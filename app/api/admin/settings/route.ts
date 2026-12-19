import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { siteSettingsSchema } from '@/lib/validation';
import { recordContentVersion } from '@/lib/versions';
import { DEFAULT_SETTINGS } from '@/lib/content';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { data } = await getSupabaseAdmin()
    .from('site_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  return NextResponse.json({ settings: { ...DEFAULT_SETTINGS, ...(data ?? {}) } });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdmin(['super_admin', 'admin']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = siteSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please check your settings.' },
      { status: 400 }
    );
  }

  const db = getSupabaseAdmin();
  const payload = { id: 1, ...parsed.data };
  const { data, error } = await db
    .from('site_settings')
    .upsert(payload, { onConflict: 'id' })
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await recordContentVersion({
    entityType: 'site_settings',
    entityId: '1',
    entityLabel: 'Website Settings',
    action: 'publish',
    snapshot: data as Record<string, unknown>,
    admin: auth.admin,
  });

  revalidatePath('/', 'layout');
  return NextResponse.json({ settings: data });
}
