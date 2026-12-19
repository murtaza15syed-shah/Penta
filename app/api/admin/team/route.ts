import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { hashPassword } from '@/lib/security';

export const dynamic = 'force-dynamic';

const createStaffSchema = z.object({
  full_name: z.string().trim().min(2, 'Please enter a full name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(200),
  password: z.string().min(10, 'Password must be at least 10 characters.').max(128),
  role: z.enum(['super_admin', 'admin', 'editor']),
});

const updateStaffSchema = z.object({
  id: z.string().uuid(),
  full_name: z.string().trim().min(2).max(120).optional(),
  role: z.enum(['super_admin', 'admin', 'editor']).optional(),
  is_active: z.boolean().optional(),
  new_password: z.string().min(10).max(128).optional().or(z.literal('')),
});

export async function GET() {
  const auth = await requireAdmin(['super_admin', 'admin']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { data, error } = await getSupabaseAdmin()
    .from('admin_users')
    .select('id, email, full_name, role, is_active, last_login_at, created_at')
    .order('created_at', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ users: data ?? [], currentAdminId: auth.admin.id, currentRole: auth.admin.role });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(['super_admin']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = createStaffSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please check the staff details.' },
      { status: 400 }
    );
  }

  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('admin_users')
    .insert({
      full_name: parsed.data.full_name,
      email: parsed.data.email.toLowerCase(),
      password_hash: hashPassword(parsed.data.password),
      role: parsed.data.role,
      is_active: true,
    })
    .select('id, email, full_name, role, is_active, last_login_at, created_at')
    .single();

  if (error) {
    return NextResponse.json(
      {
        error:
          error.code === '23505'
            ? 'An administrator with this email already exists.'
            : error.message,
      },
      { status: error.code === '23505' ? 409 : 500 }
    );
  }

  return NextResponse.json({ user: data }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdmin(['super_admin']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = updateStaffSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid update payload.' },
      { status: 400 }
    );
  }

  if (parsed.data.id === auth.admin.id && parsed.data.is_active === false) {
    return NextResponse.json(
      { error: 'You cannot deactivate your own currently signed-in account.' },
      { status: 400 }
    );
  }

  const updatePayload: Record<string, unknown> = {};
  if (parsed.data.full_name) updatePayload.full_name = parsed.data.full_name;
  if (parsed.data.role) updatePayload.role = parsed.data.role;
  if (typeof parsed.data.is_active === 'boolean') updatePayload.is_active = parsed.data.is_active;
  if (parsed.data.new_password) {
    updatePayload.password_hash = hashPassword(parsed.data.new_password);
  }

  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('admin_users')
    .update(updatePayload)
    .eq('id', parsed.data.id)
    .select('id, email, full_name, role, is_active, last_login_at, created_at')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Revoke sessions if deactivated or password changed
  if (parsed.data.is_active === false || parsed.data.new_password) {
    await db.from('admin_sessions').delete().eq('admin_id', parsed.data.id);
  }

  return NextResponse.json({ user: data });
}
