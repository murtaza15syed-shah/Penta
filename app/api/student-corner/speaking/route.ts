import { NextRequest, NextResponse } from 'next/server';
import {
  evaluateSpeakingLocally,
  evaluateSpeakingTranscript,
  isAiConfigured,
  transcribeSpeakingAudio,
} from '@/lib/ai';
import { getCurrentStudent } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/security';
import { getSupabaseAdmin, isAdminDbConfigured } from '@/lib/supabase-admin';

const MAX_AUDIO_BYTES = 12 * 1024 * 1024; // 12 MB

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = await checkRateLimit(`ai-speaking:${ip}`, {
    maxAttempts: 20,
    windowSeconds: 3600,
    blockSeconds: 1800,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'You have reached the hourly speaking practice limit. Please try again shortly.' },
      { status: 429 }
    );
  }

  const aiEnabled = isAiConfigured();

  let examType: 'IELTS' | 'PTE' = 'IELTS';
  let promptTitle = '';
  let promptText = '';
  let transcript = '';
  let durationSeconds = 0;
  let guestSessionId = '';
  let hadAudioRecording = false;

  const contentType = req.headers.get('content-type') || '';

  try {
    if (contentType.includes('multipart/form-data')) {
      const form = await req.formData();
      examType = form.get('exam_type') === 'PTE' ? 'PTE' : 'IELTS';
      promptTitle = String(form.get('prompt_title') || '').trim().slice(0, 200);
      promptText = String(form.get('prompt_text') || '').trim().slice(0, 2000);
      transcript = String(form.get('transcript') || '').trim().slice(0, 6000);
      durationSeconds = Math.max(0, Number(form.get('duration_seconds') || 0));
      guestSessionId = String(form.get('guest_session_id') || '').trim().slice(0, 120);

      const audio = form.get('audio');
      if (audio instanceof Blob && audio.size > 0) {
        if (audio.size > MAX_AUDIO_BYTES) {
          return NextResponse.json(
            {
              error:
                'Audio recording exceeds the 12 MB limit. Please record a shorter response (up to 2 minutes).',
            },
            { status: 400 }
          );
        }
        hadAudioRecording = true;
        if (aiEnabled) {
          const fileName = (audio as File).name || 'speaking.webm';
          transcript = await transcribeSpeakingAudio(audio, fileName);
        }
      }
    } else {
      const body = (await req.json()) as Record<string, unknown>;
      examType = body.exam_type === 'PTE' ? 'PTE' : 'IELTS';
      promptTitle = String(body.prompt_title || '').trim().slice(0, 200);
      promptText = String(body.prompt_text || '').trim().slice(0, 2000);
      transcript = String(body.transcript || '').trim().slice(0, 6000);
      durationSeconds = Math.max(0, Number(body.duration_seconds || 0));
      guestSessionId = String(body.guest_session_id || '').trim().slice(0, 120);
    }

    if (!transcript || transcript.length < 15) {
      return NextResponse.json(
        {
          configured: aiEnabled,
          error: aiEnabled
            ? 'We could not detect enough spoken words. Please speak clearly into your microphone or type at least 15 characters.'
            : 'No speech text was captured from your browser microphone. Speak clearly in Chrome/Edge (with live speech transcription) or type/paste your spoken words below — or add OPENAI_API_KEY / GEMINI_API_KEY in .env.local for server-side audio transcription.',
        },
        { status: 400 }
      );
    }

    const feedback = aiEnabled
      ? await evaluateSpeakingTranscript({
          examType,
          promptText,
          transcript,
          durationSeconds,
          hadAudioRecording,
        })
      : evaluateSpeakingLocally({
          examType,
          transcript,
          durationSeconds,
        });

    const wordCount = transcript.split(/\s+/).filter(Boolean).length;
    const student = await getCurrentStudent();
    let savedToAccount = false;

    if (isAdminDbConfigured()) {
      try {
        await getSupabaseAdmin().from('ai_practice_submissions').insert({
          student_id: student?.id ?? null,
          guest_session_id: student ? '' : guestSessionId || 'guest',
          practice_type: 'speaking',
          exam_type: examType,
          prompt_title: promptTitle || `${examType} Speaking Practice`,
          prompt_text: promptText,
          transcript,
          word_count: wordCount,
          estimated_score: feedback.estimated_score,
          feedback,
        });
        savedToAccount = Boolean(student);
      } catch {
        // non-fatal
      }
    }

    return NextResponse.json({
      configured: aiEnabled,
      mode: aiEnabled ? 'ai' : 'local',
      transcript,
      wordCount,
      savedToAccount,
      feedback,
    });
  } catch (err) {
    return NextResponse.json(
      {
        configured: aiEnabled,
        error:
          err instanceof Error
            ? `Could not evaluate speaking response: ${err.message}`
            : 'Could not evaluate speaking response.',
      },
      { status: 500 }
    );
  }
}
