import { NextRequest, NextResponse } from 'next/server';
import {
  createStudentSession,
  destroyStudentSession,
  getCurrentStudent,
} from '@/lib/auth';
import { getSupabaseAdmin, isAdminDbConfigured } from '@/lib/supabase-admin';
import {
  checkRateLimit,
  getClientIp,
  hashPassword,
  verifyPassword,
} from '@/lib/security';
import { studentLoginSchema, studentRegisterSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isAdminDbConfigured()) {
    return NextResponse.json({
      dbConfigured: false,
      student: null,
      attempts: [],
      aiSubmissions: [],
    });
  }

  const student = await getCurrentStudent();
  if (!student) {
    return NextResponse.json({
      dbConfigured: true,
      student: null,
      attempts: [],
      aiSubmissions: [],
    });
  }

  const db = getSupabaseAdmin();
  const [attemptsRes, aiRes] = await Promise.all([
    db
      .from('mock_test_attempts')
      .select('id, test_id, score, max_score, percentage, estimated_band, section_breakdown, time_spent_seconds, completed_at, test:test_id (slug, title, exam_type, category)')
      .eq('student_id', student.id)
      .order('completed_at', { ascending: false })
      .limit(30),
    db
      .from('ai_practice_submissions')
      .select('id, practice_type, exam_type, prompt_title, word_count, estimated_score, feedback, created_at')
      .eq('student_id', student.id)
      .order('created_at', { ascending: false })
      .limit(30),
  ]);

  return NextResponse.json({
    dbConfigured: true,
    student,
    attempts: attemptsRes.data ?? [],
    aiSubmissions: aiRes.data ?? [],
  });
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (body.action === 'logout') {
    const res = NextResponse.json({ ok: true });
    await destroyStudentSession(res);
    return res;
  }

  if (!isAdminDbConfigured()) {
    return NextResponse.json(
      {
        error:
          'Student accounts require database configuration. You can still take all mock tests as a guest without signing in!',
      },
      { status: 503 }
    );
  }

  const ip = getClientIp(req);
  const limit = await checkRateLimit(`student-auth:${ip}`, {
    maxAttempts: 12,
    windowSeconds: 900,
    blockSeconds: 600,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many account attempts. Please wait a few minutes and try again.' },
      { status: 429 }
    );
  }

  const db = getSupabaseAdmin();

  if (body.action === 'register') {
    const parsed = studentRegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please check your registration details.' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const { data: existing } = await db
      .from('student_users')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please sign in instead.' },
        { status: 409 }
      );
    }

    const { data: created, error } = await db
      .from('student_users')
      .insert({
        email,
        full_name: parsed.data.full_name,
        password_hash: hashPassword(parsed.data.password),
        target_destination: parsed.data.target_destination,
        target_test: parsed.data.target_test,
      })
      .select('id, email, full_name, target_destination, target_test, created_at')
      .single();

    if (error || !created) {
      return NextResponse.json({ error: 'Could not create account.' }, { status: 500 });
    }

    const res = NextResponse.json({ student: created }, { status: 201 });
    await createStudentSession(created.id, res);
    return res;
  }

  if (body.action === 'login') {
    const parsed = studentLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please enter your email and password.' },
        { status: 400 }
      );
    }

    const { data: student } = await db
      .from('student_users')
      .select('*')
      .eq('email', parsed.data.email.toLowerCase())
      .maybeSingle();

    if (!student || !verifyPassword(parsed.data.password, student.password_hash)) {
      return NextResponse.json({ error: 'Email or password is incorrect.' }, { status: 401 });
    }

    const safeStudent = {
      id: student.id,
      email: student.email,
      full_name: student.full_name,
      target_destination: student.target_destination,
      target_test: student.target_test,
      created_at: student.created_at,
    };

    const res = NextResponse.json({ student: safeStudent });
    await createStudentSession(student.id, res);
    return res;
  }

  return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
}
