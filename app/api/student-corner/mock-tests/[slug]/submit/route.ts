import { NextRequest, NextResponse } from 'next/server';
import { getCurrentStudent } from '@/lib/auth';
import { getMockTestWithAnswerKey } from '@/lib/content';
import { gradeMockTest } from '@/lib/mock-scoring';
import { getSupabaseAdmin, isAdminDbConfigured } from '@/lib/supabase-admin';
import { mockSubmissionSchema } from '@/lib/validation';

export async function POST(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = mockSubmissionSchema.safeParse({
    ...body,
    test_slug: params.slug,
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid test submission.' },
      { status: 400 }
    );
  }

  const loaded = await getMockTestWithAnswerKey(params.slug);
  if (!loaded) {
    return NextResponse.json({ error: 'Practice test not found.' }, { status: 404 });
  }

  const graded = gradeMockTest({
    examType: loaded.test.exam_type,
    category: loaded.test.category,
    sections: loaded.test.sections,
    questions: loaded.questions,
    answers: parsed.data.answers,
  });

  const student = await getCurrentStudent();
  let savedToAccount = false;

  if (isAdminDbConfigured() && loaded.fromDb) {
    try {
      await getSupabaseAdmin().from('mock_test_attempts').insert({
        test_id: loaded.test.id,
        student_id: student?.id ?? null,
        guest_session_id: student ? '' : parsed.data.guest_session_id || 'guest',
        answers: parsed.data.answers,
        score: graded.score,
        max_score: graded.maxScore,
        percentage: graded.percentage,
        estimated_band: graded.estimatedBand,
        section_breakdown: graded.sectionBreakdown,
        time_spent_seconds: parsed.data.time_spent_seconds,
      });
      savedToAccount = Boolean(student);
    } catch {
      // Non-fatal: student still receives full graded result
    }
  }

  return NextResponse.json({
    test: {
      slug: loaded.test.slug,
      title: loaded.test.title,
      exam_type: loaded.test.exam_type,
      category: loaded.test.category,
    },
    savedToAccount,
    disclaimer: `This score is an unofficial PENTA practice estimate and not an official ${loaded.test.exam_type} examination result.`,
    ...graded,
  });
}
