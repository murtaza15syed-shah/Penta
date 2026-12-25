import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { recordContentVersion } from '@/lib/versions';
import { slugify } from '@/lib/security';
import { RESOURCE_CONFIGS } from '@/lib/admin-resources';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  { params }: { params: { resource: string } }
) {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const cfg = RESOURCE_CONFIGS[params.resource];
  if (!cfg) {
    return NextResponse.json({ error: 'Unknown content resource.' }, { status: 404 });
  }

  const { data, error } = await getSupabaseAdmin()
    .from(cfg.table)
    .select(cfg.select)
    .order(cfg.orderBy, { ascending: cfg.ascending });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [] });
}

export async function POST(
  req: NextRequest,
  { params }: { params: { resource: string } }
) {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const cfg = RESOURCE_CONFIGS[params.resource];
  if (!cfg || !cfg.schema) {
    return NextResponse.json({ error: 'Creation is not supported for this resource.' }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (cfg.hasSlug && (!body.slug || typeof body.slug !== 'string' || !body.slug.trim())) {
    const fallbackLabel = String(body[cfg.labelField] || 'item');
    body.slug = slugify(fallbackLabel);
  } else if (cfg.hasSlug && typeof body.slug === 'string') {
    body.slug = slugify(body.slug);
  }

  const parsed = cfg.schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please check the form fields.' },
      { status: 400 }
    );
  }

  const payload = { ...(parsed.data as Record<string, unknown>) };
  if (params.resource === 'pages') {
    const mode = payload.mode;
    delete payload.mode;
    if (mode === 'draft') {
      payload.draft_content = payload.content;
      payload.has_unpublished_changes = true;
      payload.is_published = false;
    }
  }
  if (params.resource === 'scholarships') {
    payload.last_updated = new Date().toISOString();
  }

  if (params.resource === 'universities' && payload.is_featured === true) {
    const { count } = await getSupabaseAdmin()
      .from('universities')
      .select('id', { count: 'exact', head: true })
      .eq('is_featured', true);
    if ((count ?? 0) >= 4) {
      return NextResponse.json(
        {
          error:
            'You can show at most 4 universities on the homepage. Please remove one from the homepage before adding another.',
        },
        { status: 400 }
      );
    }
  }

  const { data, error } = await getSupabaseAdmin()
    .from(cfg.table)
    .insert(payload)
    .select(cfg.select)
    .single();

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json(
        { error: 'An entry with this URL slug already exists. Please use a different slug.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const record = data as unknown as Record<string, unknown>;
  await recordContentVersion({
    entityType: cfg.entityType,
    entityId: String(record.id),
    entityLabel: String(record[cfg.labelField] || ''),
    action: 'create',
    snapshot: record,
    admin: auth.admin,
  });

  for (const p of cfg.revalidatePaths) revalidatePath(p);
  return NextResponse.json({ item: data }, { status: 201 });
}
