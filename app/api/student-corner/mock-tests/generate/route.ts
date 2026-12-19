import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generateIeltsMockTestWithAI, generatePteMockTestWithAI } from '@/lib/ai';
import { getSupabaseAdmin, isAdminDbConfigured } from '@/lib/supabase-admin';
import { rememberGeneratedMockTest } from '@/lib/content';
import { checkRateLimit, getClientIp } from '@/lib/security';
import type { MockTest, MockTestQuestion } from '@/lib/types';

export const dynamic = 'force-dynamic';

const generateRequestSchema = z.object({
  exam_type: z.enum(['IELTS', 'PTE']).optional().default('IELTS'),
  module: z
    .enum(['Academic Reading', 'Listening', 'Reading & Language'])
    .default('Academic Reading'),
  theme: z
    .enum(['random', 'science', 'society', 'history', 'education'])
    .optional()
    .default('random'),
  seen_topics: z.array(z.string().max(200)).max(60).optional().default([]),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = await checkRateLimit(`mock_gen:${ip}`, {
    maxAttempts: 30,
    windowSeconds: 900,
    blockSeconds: 300,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `You have generated many tests in a short time. Please wait ${limit.retryAfterSeconds} seconds before creating another test.`,
      },
      { status: 429 }
    );
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    // Allow empty body with defaults
  }

  const parsed = generateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid mock test request.' },
      { status: 400 }
    );
  }

  const generated =
    parsed.data.exam_type === 'PTE'
      ? await generatePteMockTestWithAI({
          module:
            parsed.data.module === 'Listening' ? 'Listening' : 'Reading & Language',
          seenTopics: parsed.data.seen_topics,
        })
      : await generateIeltsMockTestWithAI({
          module:
            parsed.data.module === 'Listening' ? 'Listening' : 'Academic Reading',
          seenTopics: parsed.data.seen_topics,
          theme: parsed.data.theme,
        });

  let storedId = generated.slug;
  let storedQuestions: MockTestQuestion[] = generated.questions.map((q) => ({
    ...q,
    id: `${generated.slug}-q${q.question_number}`,
    test_id: generated.slug,
  }));

  if (isAdminDbConfigured()) {
    try {
      const db = getSupabaseAdmin();
      const { data: created, error: testErr } = await db
        .from('mock_tests')
        .insert({
          slug: generated.slug,
          exam_type: generated.exam_type,
          category: generated.category,
          title: generated.title,
          description: generated.description,
          instructions: generated.instructions,
          duration_minutes: generated.duration_minutes,
          difficulty: generated.difficulty,
          sections: generated.sections,
          is_published: true,
          is_sample: false,
          sort_order: 999,
        })
        .select('id')
        .single();

      if (!testErr && created?.id) {
        storedId = created.id;
        const rows = generated.questions.map((q) => ({
          test_id: created.id,
          section_index: q.section_index,
          question_number: q.question_number,
          question_type: q.question_type,
          prompt: q.prompt,
          options: q.options,
          correct_answer: q.correct_answer,
          explanation: q.explanation,
          points: q.points || 1,
        }));

        const { data: insertedQs, error: qErr } = await db
          .from('mock_test_questions')
          .insert(rows)
          .select('*')
          .order('question_number');

        if (!qErr && insertedQs) {
          storedQuestions = insertedQs as MockTestQuestion[];
        }
      }
    } catch {
      // Non-fatal: in-memory store below keeps the generated test playable and gradable
    }
  }

  const fullEntry: MockTest & { questions: MockTestQuestion[] } = {
    id: storedId,
    slug: generated.slug,
    exam_type: generated.exam_type,
    category: generated.category,
    title: generated.title,
    description: generated.description,
    instructions: generated.instructions,
    duration_minutes: generated.duration_minutes,
    difficulty: generated.difficulty,
    sections: generated.sections,
    is_published: true,
    is_sample: false,
    sort_order: 999,
    question_count: storedQuestions.length,
    questions: storedQuestions,
  };
  rememberGeneratedMockTest(fullEntry);

  return NextResponse.json({
    slug: generated.slug,
    exam_type: generated.exam_type,
    title: generated.title,
    category: generated.category,
    duration_minutes: generated.duration_minutes,
    question_count: storedQuestions.length,
    topic_ids: generated.topic_ids,
    generated_by: generated.generated_by,
  });
}
