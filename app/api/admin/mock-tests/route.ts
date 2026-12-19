import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { slugify } from '@/lib/security';
import { recordContentVersion } from '@/lib/versions';
import { invalidateContentCache } from '@/lib/content';

export const dynamic = 'force-dynamic';

const mockTestSchema = z.object({
  slug: z.string().trim().min(2).max(120),
  exam_type: z.enum(['IELTS', 'PTE']),
  category: z.string().trim().min(2).max(80),
  title: z.string().trim().min(3, 'Test title is required.').max(200),
  description: z.string().trim().max(1000).optional().default(''),
  instructions: z.string().trim().max(2000).optional().default(''),
  duration_minutes: z.number().int().min(5).max(180).default(20),
  difficulty: z.string().trim().max(60).optional().default('Intermediate'),
  sections: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(200),
        subtitle: z.string().trim().max(240).optional().default(''),
        passage: z.string().trim().max(15000).optional().default(''),
        audio_script: z.string().trim().max(15000).optional().default(''),
        recommended_minutes: z.number().int().min(1).max(120).optional(),
        source_reference: z.string().trim().max(240).optional().default(''),
        question_groups: z
          .array(
            z.object({
              from: z.number().int().min(1),
              to: z.number().int().min(1),
              title: z.string().trim().max(120).optional().default(''),
              instruction: z.string().trim().max(1200),
            })
          )
          .optional(),
      })
    )
    .min(1, 'Add at least one section.'),
  questions: z
    .array(
      z.object({
        section_index: z.number().int().min(0),
        question_number: z.number().int().min(1),
        question_type: z.enum(['mcq', 'true_false_ng', 'fill_blank']),
        prompt: z.string().trim().min(3).max(1500),
        options: z.array(z.string().trim().max(400)).optional().default([]),
        correct_answer: z.string().trim().min(1).max(400),
        explanation: z.string().trim().max(1500).optional().default(''),
        points: z.number().int().min(1).max(10).optional().default(1),
      })
    )
    .min(1, 'Add at least one question.'),
  is_published: z.boolean().optional().default(true),
  is_sample: z.boolean().optional().default(false),
  sort_order: z.number().int().min(0).max(999).optional().default(0),
});

export async function GET() {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = getSupabaseAdmin();
  const [testsRes, questionsRes] = await Promise.all([
    db.from('mock_tests').select('*').not('slug', 'like', 'ai-gen-%').order('sort_order'),
    db.from('mock_test_questions').select('*').order('question_number'),
  ]);

  if (testsRes.error) {
    return NextResponse.json({ error: testsRes.error.message }, { status: 500 });
  }

  const byTest = new Map<string, unknown[]>();
  for (const q of questionsRes.data ?? []) {
    const list = byTest.get(q.test_id) ?? [];
    list.push(q);
    byTest.set(q.test_id, list);
  }

  const tests = (testsRes.data ?? []).map((t) => ({
    ...t,
    questions: byTest.get(t.id) ?? [],
  }));

  return NextResponse.json({ tests });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (!body.slug || typeof body.slug !== 'string' || !body.slug.trim()) {
    body.slug = slugify(String(body.title || 'mock-test'));
  } else {
    body.slug = slugify(body.slug);
  }

  const parsed = mockTestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please check the mock test fields.' },
      { status: 400 }
    );
  }

  const { questions, ...testData } = parsed.data;
  const db = getSupabaseAdmin();

  const { data: created, error } = await db
    .from('mock_tests')
    .insert(testData)
    .select('*')
    .single();

  if (error || !created) {
    return NextResponse.json(
      {
        error:
          error?.code === '23505'
            ? 'A mock test with this URL slug already exists.'
            : error?.message || 'Could not create mock test.',
      },
      { status: error?.code === '23505' ? 409 : 500 }
    );
  }

  const questionRows = questions.map((q, idx) => ({
    test_id: created.id,
    section_index: q.section_index,
    question_number: idx + 1,
    question_type: q.question_type,
    prompt: q.prompt,
    options: q.question_type === 'true_false_ng' ? ['TRUE', 'FALSE', 'NOT GIVEN'] : q.options,
    correct_answer: q.correct_answer,
    explanation: q.explanation,
    points: q.points,
  }));

  const { error: qError } = await db.from('mock_test_questions').insert(questionRows);
  if (qError) {
    await db.from('mock_tests').delete().eq('id', created.id);
    return NextResponse.json({ error: qError.message }, { status: 500 });
  }

  await recordContentVersion({
    entityType: 'mock_test',
    entityId: created.id,
    entityLabel: created.title,
    action: 'create',
    snapshot: { ...created, questions: questionRows },
    admin: auth.admin,
  });

  revalidatePath('/student-corner/ielts');
  revalidatePath('/student-corner/pte');
  return NextResponse.json({ test: { ...created, questions: questionRows } }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const id = typeof body.id === 'string' ? body.id : '';
  if (!id) {
    return NextResponse.json({ error: 'Mock test ID is required.' }, { status: 400 });
  }

  if (typeof body.slug === 'string') body.slug = slugify(body.slug);

  const parsed = mockTestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please check the mock test fields.' },
      { status: 400 }
    );
  }

  const { questions, ...testData } = parsed.data;
  const db = getSupabaseAdmin();

  const { data: updated, error } = await db
    .from('mock_tests')
    .update(testData)
    .eq('id', id)
    .select('*')
    .single();

  if (error || !updated) {
    return NextResponse.json({ error: error?.message || 'Could not update mock test.' }, { status: 500 });
  }

  await db.from('mock_test_questions').delete().eq('test_id', id);

  const questionRows = questions.map((q, idx) => ({
    test_id: id,
    section_index: q.section_index,
    question_number: idx + 1,
    question_type: q.question_type,
    prompt: q.prompt,
    options: q.question_type === 'true_false_ng' ? ['TRUE', 'FALSE', 'NOT GIVEN'] : q.options,
    correct_answer: q.correct_answer,
    explanation: q.explanation,
    points: q.points,
  }));

  const { error: qError } = await db.from('mock_test_questions').insert(questionRows);
  if (qError) {
    return NextResponse.json({ error: qError.message }, { status: 500 });
  }

  await recordContentVersion({
    entityType: 'mock_test',
    entityId: id,
    entityLabel: updated.title,
    action: 'update',
    snapshot: { ...updated, questions: questionRows },
    admin: auth.admin,
  });

  revalidatePath('/student-corner/ielts');
  revalidatePath('/student-corner/pte');
  return NextResponse.json({ test: { ...updated, questions: questionRows } });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin(['super_admin', 'admin']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const id = req.nextUrl.searchParams.get('id') || '';
  if (!id) return NextResponse.json({ error: 'Test ID is required.' }, { status: 400 });

  const db = getSupabaseAdmin();
  const { error } = await db.from('mock_tests').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  invalidateContentCache('mock_test');
  revalidatePath('/student-corner/ielts');
  revalidatePath('/student-corner/pte');
  return NextResponse.json({ ok: true });
}
