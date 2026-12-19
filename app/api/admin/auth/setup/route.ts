import { NextRequest, NextResponse } from 'next/server';
import { createAdminSession, hasAnyAdmin } from '@/lib/auth';
import { getSupabaseAdmin, isAdminDbConfigured } from '@/lib/supabase-admin';
import { checkRateLimit, getClientIp, hashPassword } from '@/lib/security';
import { adminSetupSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  if (!isAdminDbConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured. Please add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.' },
      { status: 503 }
    );
  }

  const ip = getClientIp(req);
  const limit = await checkRateLimit(`admin-setup:${ip}`, {
    maxAttempts: 5,
    windowSeconds: 900,
    blockSeconds: 900,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many setup attempts. Please try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minutes.` },
      { status: 429 }
    );
  }

  // Strictly block once any administrator account exists (no open admin registration)
  const adminExists = await hasAnyAdmin();
  if (adminExists) {
    return NextResponse.json(
      { error: 'An administrator account already exists. Public admin registration is disabled.' },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = adminSetupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please check your setup details.' },
      { status: 400 }
    );
  }

  const expectedCode = process.env.ADMIN_SETUP_CODE?.trim();
  if (expectedCode && parsed.data.setup_code !== expectedCode) {
    return NextResponse.json({ error: 'Invalid administrator setup code.' }, { status: 403 });
  }

  const db = getSupabaseAdmin();
  const passwordHash = hashPassword(parsed.data.password);

  const { data: created, error } = await db
    .from('admin_users')
    .insert({
      email: parsed.data.email.toLowerCase(),
      full_name: parsed.data.full_name,
      password_hash: passwordHash,
      role: 'super_admin',
      is_active: true,
    })
    .select('id, email, full_name, role, is_active, created_at')
    .single();

  if (error || !created) {
    const msg = error?.message || '';
    if (msg.toLowerCase().includes('schema cache') || error?.code === 'PGRST205') {
      return NextResponse.json(
        {
          error:
            'Database tables are not created in Supabase yet. Refresh this page, copy the Setup SQL, run it in your Supabase SQL Editor, and try again.',
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: msg || 'Could not create the initial administrator account.' },
      { status: 500 }
    );
  }

  const response = NextResponse.json({ admin: created }, { status: 201 });
  await createAdminSession(
    created.id,
    { ip, userAgent: req.headers.get('user-agent') || '' },
    response
  );
  return response;
}
