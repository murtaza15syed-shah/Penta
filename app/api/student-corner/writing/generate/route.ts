import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generateWritingTaskWithAI } from '@/lib/ai';
import { checkRateLimit, getClientIp } from '@/lib/security';

export const dynamic = 'force-dynamic';

const reqSchema = z.object({
  format: z
    .enum(['ielts_task1', 'ielts_task2', 'pte_essay', 'pte_swt'])
    .default('ielts_task2'),
  theme: z
    .enum(['random', 'science', 'society', 'history', 'education'])
    .optional()
    .default('random'),
  seen_topics: z.array(z.string().max(200)).max(60).optional().default([]),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = await checkRateLimit(`writing_gen:${ip}`, {
    maxAttempts: 40,
    windowSeconds: 900,
    blockSeconds: 300,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Please wait ${limit.retryAfterSeconds} seconds before generating another writing prompt.` },
      { status: 429 }
    );
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    // use defaults
  }

  const parsed = reqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid writing prompt request.' },
      { status: 400 }
    );
  }

  const task = await generateWritingTaskWithAI({
    format: parsed.data.format,
    seenTopics: parsed.data.seen_topics,
    theme: parsed.data.theme,
  });

  return NextResponse.json({ task });
}
