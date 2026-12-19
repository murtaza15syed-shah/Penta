import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';
import { getSupabaseAdmin, isAdminDbConfigured } from './supabase-admin';
import { generateSessionToken, hashToken } from './security';
import type { AdminUser, StudentUser } from './types';

export const ADMIN_COOKIE_NAME = 'penta_admin_session';
export const STUDENT_COOKIE_NAME = 'penta_student_session';

const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const STUDENT_SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

// ─────────────────── Admin Authentication ───────────────────

export async function hasAnyAdmin(): Promise<boolean> {
  if (!isAdminDbConfigured()) return false;
  try {
    const { count, error } = await getSupabaseAdmin()
      .from('admin_users')
      .select('id', { count: 'exact' })
      .limit(1);
    if (error) return false;
    return (count ?? 0) > 0;
  } catch {
    return false;
  }
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  if (!isAdminDbConfigured()) return null;
  try {
    const token = cookies().get(ADMIN_COOKIE_NAME)?.value;
    if (!token) return null;

    const tokenHash = hashToken(token);
    const db = getSupabaseAdmin();
    const { data: session } = await db
      .from('admin_sessions')
      .select('id, admin_id, expires_at')
      .eq('token_hash', tokenHash)
      .maybeSingle();

    if (!session) return null;
    if (new Date(session.expires_at).getTime() <= Date.now()) {
      await db.from('admin_sessions').delete().eq('id', session.id);
      return null;
    }

    const { data: admin } = await db
      .from('admin_users')
      .select('id, email, full_name, role, is_active, last_login_at, created_at')
      .eq('id', session.admin_id)
      .maybeSingle();

    if (!admin || !admin.is_active) return null;
    return admin as AdminUser;
  } catch {
    return null;
  }
}

export async function requireAdmin(
  allowedRoles: Array<'super_admin' | 'admin' | 'editor'> = ['super_admin', 'admin', 'editor']
): Promise<{ admin: AdminUser } | { error: string; status: number }> {
  if (!isAdminDbConfigured()) {
    return {
      error:
        'Database admin credentials (SUPABASE_SERVICE_ROLE_KEY) are not configured on the server.',
      status: 503,
    };
  }
  const admin = await getCurrentAdmin();
  if (!admin) {
    return { error: 'Please sign in to access this area.', status: 401 };
  }
  if (!allowedRoles.includes(admin.role)) {
    return { error: 'You do not have permission to perform this action.', status: 403 };
  }
  return { admin };
}

export async function createAdminSession(
  adminId: string,
  meta: { ip: string; userAgent: string },
  response: NextResponse
): Promise<void> {
  const token = generateSessionToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + ADMIN_SESSION_TTL_SECONDS * 1000).toISOString();

  const db = getSupabaseAdmin();
  await db.from('admin_sessions').insert({
    admin_id: adminId,
    token_hash: tokenHash,
    expires_at: expiresAt,
    ip_address: meta.ip.slice(0, 100),
    user_agent: meta.userAgent.slice(0, 300),
  });

  await db
    .from('admin_users')
    .update({ last_login_at: new Date().toISOString() })
    .eq('id', adminId);

  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  });
}

export async function destroyAdminSession(response: NextResponse): Promise<void> {
  const token = cookies().get(ADMIN_COOKIE_NAME)?.value;
  if (token && isAdminDbConfigured()) {
    try {
      await getSupabaseAdmin()
        .from('admin_sessions')
        .delete()
        .eq('token_hash', hashToken(token));
    } catch {
      // ignore
    }
  }
  response.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

// ─────────────────── Optional Student Accounts ───────────────────

export async function getCurrentStudent(): Promise<StudentUser | null> {
  if (!isAdminDbConfigured()) return null;
  try {
    const token = cookies().get(STUDENT_COOKIE_NAME)?.value;
    if (!token) return null;

    const db = getSupabaseAdmin();
    const { data: session } = await db
      .from('student_sessions')
      .select('id, student_id, expires_at')
      .eq('token_hash', hashToken(token))
      .maybeSingle();

    if (!session) return null;
    if (new Date(session.expires_at).getTime() <= Date.now()) {
      await db.from('student_sessions').delete().eq('id', session.id);
      return null;
    }

    const { data: student } = await db
      .from('student_users')
      .select('id, email, full_name, target_destination, target_test, created_at')
      .eq('id', session.student_id)
      .maybeSingle();

    return (student as StudentUser) ?? null;
  } catch {
    return null;
  }
}

export async function createStudentSession(
  studentId: string,
  response: NextResponse
): Promise<void> {
  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + STUDENT_SESSION_TTL_SECONDS * 1000).toISOString();

  await getSupabaseAdmin().from('student_sessions').insert({
    student_id: studentId,
    token_hash: hashToken(token),
    expires_at: expiresAt,
  });

  response.cookies.set(STUDENT_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: STUDENT_SESSION_TTL_SECONDS,
  });
}

export async function destroyStudentSession(response: NextResponse): Promise<void> {
  const token = cookies().get(STUDENT_COOKIE_NAME)?.value;
  if (token && isAdminDbConfigured()) {
    try {
      await getSupabaseAdmin()
        .from('student_sessions')
        .delete()
        .eq('token_hash', hashToken(token));
    } catch {
      // ignore
    }
  }
  response.cookies.set(STUDENT_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}
