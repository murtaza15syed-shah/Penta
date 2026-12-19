import { NextRequest, NextResponse } from 'next/server';
import { createAdminSession } from '@/lib/auth';
import { getSupabaseAdmin, isAdminDbConfigured } from '@/lib/supabase-admin';
import { checkRateLimit, getClientIp, resetRateLimit, verifyPassword } from '@/lib/security';
import { adminLoginSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  if (!isAdminDbConfigured()) {
    return NextResponse.json(
      { error: 'Database admin credentials are not configured on the server.' },
      { status: 503 }
    );
  }

  const ip = getClientIp(req);
  const rateKey = `admin-login:${ip}`;
  const limit = await checkRateLimit(rateKey, {
    maxAttempts: 8,
    windowSeconds: 900,
    blockSeconds: 900,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many sign-in attempts. Please wait ${Math.ceil(limit.retryAfterSeconds / 60)} minutes and try again.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please enter your email and password.' },
      { status: 400 }
    );
  }

  const db = getSupabaseAdmin();
  const { data: admin } = await db
    .from('admin_users')
    .select('id, email, full_name, password_hash, role, is_active, created_at')
    .eq('email', parsed.data.email.toLowerCase())
    .maybeSingle();

  if (!admin || !admin.is_active || !verifyPassword(parsed.data.password, admin.password_hash)) {
    return NextResponse.json(
      { error: 'Email or password is incorrect.' },
      { status: 401 }
    );
  }

  await resetRateLimit(rateKey);

  const safeAdmin = {
    id: admin.id,
    email: admin.email,
    full_name: admin.full_name,
    role: admin.role,
    is_active: admin.is_active,
    created_at: admin.created_at,
  };

  const response = NextResponse.json({ admin: safeAdmin });
  await createAdminSession(
    admin.id,
    { ip, userAgent: req.headers.get('user-agent') || '' },
    response
  );
  return response;
}
