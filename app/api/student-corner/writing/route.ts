import { NextRequest, NextResponse } from 'next/server';
import {
  evaluateWritingLocally,
  evaluateWritingSubmission,
  isAiConfigured,
  type WritingFeedback,
} from '@/lib/ai';
import { getCurrentStudent } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/security';
import { getSupabaseAdmin, isAdminDbConfigured } from '@/lib/supabase-admin';
import { writingPracticeSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = await checkRateLimit(`ai-writing:${ip}`, {
    maxAttempts: 20,
    windowSeconds: 3600,
    blockSeconds: 900,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'You have reached the hourly practice feedback limit. Please try again shortly.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = writingPracticeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please check your writing submission.' },
      { status: 400 }
    );
  }

  try {
    let feedback: WritingFeedback;
    if (isAiConfigured()) {
      try {
        feedback = await evaluateWritingSubmission({
          examType: parsed.data.exam_type,
          taskType: parsed.data.task_type,
          promptText: parsed.data.prompt_text,
          responseText: parsed.data.response_text,
        });
      } catch {
        feedback = evaluateWritingLocally({
          examType: parsed.data.exam_type,
          taskType: parsed.data.task_type,
          promptText: parsed.data.prompt_text,
          responseText: parsed.data.response_text,
        });
      }
    } else {
      feedback = evaluateWritingLocally({
        examType: parsed.data.exam_type,
        taskType: parsed.data.task_type,
        promptText: parsed.data.prompt_text,
        responseText: parsed.data.response_text,
      });
    }

    const wordCount = parsed.data.response_text.split(/\s+/).filter(Boolean).length;
    const student = await getCurrentStudent();
    let savedToAccount = false;

    if (isAdminDbConfigured()) {
      try {
        await getSupabaseAdmin().from('ai_practice_submissions').insert({
          student_id: student?.id ?? null,
          guest_session_id: student ? '' : parsed.data.guest_session_id || 'guest',
          practice_type: 'writing',
          exam_type: parsed.data.exam_type,
          prompt_title: parsed.data.prompt_title,
          prompt_text: parsed.data.prompt_text,
          submission_text: parsed.data.response_text,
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
      configured: true,
      wordCount,
      savedToAccount,
      feedback,
    });
  } catch (err) {
    return NextResponse.json(
      {
        configured: true,
        error:
          err instanceof Error
            ? `Could not evaluate your writing right now: ${err.message}`
            : 'Could not evaluate your writing right now.',
      },
      { status: 500 }
    );
  }
}
