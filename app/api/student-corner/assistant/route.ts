import { NextRequest, NextResponse } from 'next/server';
import { chatWithStudyAssistant, isAiConfigured } from '@/lib/ai';
import { checkRateLimit, getClientIp } from '@/lib/security';
import { assistantChatSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  if (!isAiConfigured()) {
    return NextResponse.json(
      {
        configured: false,
        error:
          'The AI Study Abroad Assistant is waiting for an OPENAI_API_KEY to be configured on the server. Meanwhile, you can explore all study destinations, courses and services or speak directly with a PENTA consultant.',
      },
      { status: 503 }
    );
  }

  const ip = getClientIp(req);
  const limit = await checkRateLimit(`ai-assistant:${ip}`, {
    maxAttempts: 25,
    windowSeconds: 3600,
    blockSeconds: 1800,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Hourly assistant message limit reached. Please try again later or chat directly with our consultants.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = assistantChatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please enter a valid message.' },
      { status: 400 }
    );
  }

  try {
    const result = await chatWithStudyAssistant(parsed.data.messages);
    return NextResponse.json({
      configured: true,
      reply: result.reply,
      suggestWhatsApp: result.suggestWhatsApp,
    });
  } catch (err) {
    return NextResponse.json(
      {
        configured: true,
        error:
          err instanceof Error
            ? `The assistant encountered an error: ${err.message}`
            : 'The assistant could not respond right now.',
      },
      { status: 500 }
    );
  }
}
