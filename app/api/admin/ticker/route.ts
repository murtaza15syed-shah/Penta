import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { tickerSchema } from '@/lib/validation';
import { recordContentVersion } from '@/lib/versions';
import { FALLBACK_TICKER } from '@/lib/fallback-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { data } = await getSupabaseAdmin()
    .from('website_ticker')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  return NextResponse.json({ ticker: data ?? FALLBACK_TICKER });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = tickerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please check the announcement bar settings.' },
      { status: 400 }
    );
  }

  const { data, error } = await getSupabaseAdmin()
    .from('website_ticker')
    .upsert({ id: 1, ...parsed.data }, { onConflict: 'id' })
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await recordContentVersion({
    entityType: 'ticker',
    entityId: '1',
    entityLabel: `Announcement Bar (${data.is_enabled ? 'ON' : 'OFF'})`,
    action: 'publish',
    snapshot: data as Record<string, unknown>,
    admin: auth.admin,
  });

  revalidatePath('/', 'layout');
  return NextResponse.json({ ticker: data });
}
