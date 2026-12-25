import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { recordContentVersion } from '@/lib/versions';
import { slugify } from '@/lib/security';
import { RESOURCE_CONFIGS } from '@/lib/admin-resources';

export async function PUT(
  req: NextRequest,
  { params }: { params: { resource: string; id: string } }
) {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const cfg = RESOURCE_CONFIGS[params.resource];
  if (!cfg) {
    return NextResponse.json({ error: 'Unknown content resource.' }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const db = getSupabaseAdmin();

  // Enquiries status update
  if (params.resource === 'enquiries') {
    const status = String(body.status || '');
    if (!['new', 'contacted', 'resolved'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status value.' }, { status: 400 });
    }
    const { data, error } = await db
      .from('contact_enquiries')
      .update({ status })
      .eq('id', params.id)
      .select('*')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ item: data });
  }

  // Pages discard draft shortcut
  if (params.resource === 'pages' && body.action === 'discard_draft') {
    const { data, error } = await db
      .from('pages_content')
      .update({ draft_content: null, has_unpublished_changes: false })
      .eq('id', params.id)
      .select('*')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ item: data });
  }

  if (!cfg.schema) {
    return NextResponse.json({ error: 'Update not supported.' }, { status: 400 });
  }

  if (cfg.hasSlug && typeof body.slug === 'string') {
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
  let action: 'publish' | 'save_draft' | 'update' = 'update';

  if (params.resource === 'pages') {
    const mode = payload.mode;
    delete payload.mode;
    if (mode === 'draft') {
      action = 'save_draft';
      const draftContent = payload.content;
      delete payload.content;
      payload.draft_content = draftContent;
      payload.has_unpublished_changes = true;
    } else {
      action = 'publish';
      payload.draft_content = null;
      payload.has_unpublished_changes = false;
    }
  }

  if (params.resource === 'scholarships') {
    payload.last_updated = new Date().toISOString();
  }

  if (params.resource === 'universities' && payload.is_featured === true) {
    const { count } = await db
      .from('universities')
      .select('id', { count: 'exact', head: true })
      .eq('is_featured', true)
      .neq('id', params.id);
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

  const { data, error } = await db
    .from(cfg.table)
    .update(payload)
    .eq('id', params.id)
    .select(cfg.select)
    .single();

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json(
        { error: 'Another entry already uses this URL slug.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const record = data as unknown as Record<string, unknown>;
  await recordContentVersion({
    entityType: cfg.entityType,
    entityId: params.id,
    entityLabel: String(record[cfg.labelField] || ''),
    action,
    snapshot: record,
    admin: auth.admin,
  });

  for (const p of cfg.revalidatePaths) revalidatePath(p);
  if (cfg.hasSlug && record.slug) {
    revalidatePath(`/${params.resource}/${String(record.slug)}`);
    if (params.resource === 'pages') revalidatePath(`/${String(record.slug)}`);
  }

  return NextResponse.json({ item: data });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { resource: string; id: string } }
) {
  const auth = await requireAdmin(['super_admin', 'admin']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const cfg = RESOURCE_CONFIGS[params.resource];
  if (!cfg) {
    return NextResponse.json({ error: 'Unknown content resource.' }, { status: 404 });
  }

  const db = getSupabaseAdmin();
  const { data: existing } = await db
    .from(cfg.table)
    .select('*')
    .eq('id', params.id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: 'Item not found.' }, { status: 404 });
  }

  const { error } = await db.from(cfg.table).delete().eq('id', params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await recordContentVersion({
    entityType: cfg.entityType,
    entityId: params.id,
    entityLabel: String((existing as Record<string, unknown>)[cfg.labelField] || ''),
    action: 'delete',
    snapshot: existing as Record<string, unknown>,
    admin: auth.admin,
  });

  for (const p of cfg.revalidatePaths) revalidatePath(p);
  return NextResponse.json({ ok: true });
}
