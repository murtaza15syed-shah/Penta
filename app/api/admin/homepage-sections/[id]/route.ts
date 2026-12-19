import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { homepageSectionUpdateSchema } from '@/lib/validation';
import { recordContentVersion } from '@/lib/versions';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const db = getSupabaseAdmin();

  if (body.action === 'discard') {
    const { data, error } = await db
      .from('homepage_sections')
      .update({
        draft_title: null,
        draft_content: null,
        draft_is_visible: null,
        draft_sort_order: null,
        has_unpublished_changes: false,
      })
      .eq('id', params.id)
      .select('*')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ section: data });
  }

  const parsed = homepageSectionUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid section data.' },
      { status: 400 }
    );
  }

  const publishNow = parsed.data.mode === 'publish';

  const updatePayload = publishNow
    ? {
        title: parsed.data.title,
        content: parsed.data.content,
        is_visible: parsed.data.is_visible,
        background_tone: parsed.data.background_tone || 'auto',
        ...(parsed.data.sort_order !== undefined ? { sort_order: parsed.data.sort_order } : {}),
        draft_title: null,
        draft_content: null,
        draft_is_visible: null,
        draft_sort_order: null,
        has_unpublished_changes: false,
      }
    : {
        draft_title: parsed.data.title,
        draft_content: parsed.data.content,
        draft_is_visible: parsed.data.is_visible,
        background_tone: parsed.data.background_tone || 'auto',
        ...(parsed.data.sort_order !== undefined ? { draft_sort_order: parsed.data.sort_order } : {}),
        has_unpublished_changes: true,
      };

  const { data, error } = await db
    .from('homepage_sections')
    .update(updatePayload)
    .eq('id', params.id)
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await recordContentVersion({
    entityType: 'homepage_section',
    entityId: data.id,
    entityLabel: parsed.data.title,
    action: publishNow ? 'publish' : 'save_draft',
    snapshot: data as Record<string, unknown>,
    admin: auth.admin,
  });

  if (publishNow) revalidatePath('/');
  return NextResponse.json({ section: data });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdmin(['super_admin', 'admin']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = getSupabaseAdmin();
  const { data: existing } = await db
    .from('homepage_sections')
    .select('*')
    .eq('id', params.id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: 'Section not found.' }, { status: 404 });
  }

  const { error } = await db.from('homepage_sections').delete().eq('id', params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await recordContentVersion({
    entityType: 'homepage_section',
    entityId: params.id,
    entityLabel: existing.title || existing.section_key,
    action: 'delete',
    snapshot: existing as Record<string, unknown>,
    admin: auth.admin,
  });

  revalidatePath('/');
  return NextResponse.json({ ok: true });
}
