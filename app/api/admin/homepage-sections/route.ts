import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { recordContentVersion } from '@/lib/versions';
import { slugify } from '@/lib/security';
import { homepageSectionUpdateSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { data, error } = await getSupabaseAdmin()
    .from('homepage_sections')
    .select('*')
    .order('sort_order');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ sections: data ?? [] });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const db = getSupabaseAdmin();

  // Duplicate existing section
  if (typeof body.duplicate_from_id === 'string') {
    const { data: source } = await db
      .from('homepage_sections')
      .select('*')
      .eq('id', body.duplicate_from_id)
      .maybeSingle();

    if (!source) {
      return NextResponse.json({ error: 'Source section not found.' }, { status: 404 });
    }

    const { data: all } = await db
      .from('homepage_sections')
      .select('sort_order')
      .order('sort_order', { ascending: false })
      .limit(1);
    const nextOrder = ((all?.[0]?.sort_order as number) ?? 0) + 1;
    const baseKey = slugify(source.section_key || 'section');
    const uniqueKey = `${baseKey}-copy-${Date.now().toString(36)}`;

    const { data: created, error } = await db
      .from('homepage_sections')
      .insert({
        section_key: uniqueKey,
        section_type: source.section_type === 'builtin' ? source.section_key : source.section_type,
        background_tone: source.background_tone || 'auto',
        title: `${source.draft_title || source.title} (Copy)`,
        content: source.draft_content || source.content || {},
        sort_order: nextOrder,
        is_visible: false,
        draft_title: `${source.draft_title || source.title} (Copy)`,
        draft_content: source.draft_content || source.content || {},
        draft_is_visible: true,
        draft_sort_order: nextOrder,
        has_unpublished_changes: true,
      })
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await recordContentVersion({
      entityType: 'homepage_section',
      entityId: created.id,
      entityLabel: created.title,
      action: 'create',
      snapshot: created as Record<string, unknown>,
      admin: auth.admin,
    });

    return NextResponse.json({ section: created }, { status: 201 });
  }

  // Add new section from template
  const parsed = homepageSectionUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please check the section details.' },
      { status: 400 }
    );
  }

  const { data: last } = await db
    .from('homepage_sections')
    .select('sort_order')
    .order('sort_order', { ascending: false })
    .limit(1);
  const nextOrder = parsed.data.sort_order ?? ((last?.[0]?.sort_order as number) ?? 0) + 1;
  const key = parsed.data.section_key
    ? `${slugify(parsed.data.section_key)}-${Date.now().toString(36)}`
    : `custom-${Date.now().toString(36)}`;

  const publishNow = parsed.data.mode === 'publish';

  const { data: created, error } = await db
    .from('homepage_sections')
    .insert({
      section_key: key,
      section_type: parsed.data.section_type || 'rich_text',
      background_tone: parsed.data.background_tone || 'auto',
      title: parsed.data.title,
      content: parsed.data.content,
      sort_order: nextOrder,
      is_visible: publishNow ? parsed.data.is_visible : false,
      draft_title: publishNow ? null : parsed.data.title,
      draft_content: publishNow ? null : parsed.data.content,
      draft_is_visible: publishNow ? null : parsed.data.is_visible,
      draft_sort_order: publishNow ? null : nextOrder,
      has_unpublished_changes: !publishNow,
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await recordContentVersion({
    entityType: 'homepage_section',
    entityId: created.id,
    entityLabel: created.title,
    action: publishNow ? 'publish' : 'save_draft',
    snapshot: created as Record<string, unknown>,
    admin: auth.admin,
  });

  if (publishNow) revalidatePath('/');
  return NextResponse.json({ section: created }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { action?: string; order?: Array<{ id: string; sort_order: number }> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const db = getSupabaseAdmin();

  // Reorder sections (saved as draft or published)
  if (body.action === 'reorder' && Array.isArray(body.order)) {
    const publishImmediate = false;
    for (const item of body.order) {
      await db
        .from('homepage_sections')
        .update(
          publishImmediate
            ? { sort_order: item.sort_order, draft_sort_order: null }
            : { draft_sort_order: item.sort_order, has_unpublished_changes: true }
        )
        .eq('id', item.id);
    }
    const { data } = await db.from('homepage_sections').select('*').order('sort_order');
    return NextResponse.json({ sections: data ?? [] });
  }

  // Publish ALL pending homepage drafts at once
  if (body.action === 'publish_all') {
    const { data: all } = await db.from('homepage_sections').select('*').order('sort_order');
    const rows = all ?? [];

    for (const row of rows) {
      if (row.has_unpublished_changes || row.draft_sort_order !== null || row.draft_content !== null) {
        await db
          .from('homepage_sections')
          .update({
            title: row.draft_title ?? row.title,
            content: row.draft_content ?? row.content,
            is_visible: row.draft_is_visible ?? row.is_visible,
            sort_order: row.draft_sort_order ?? row.sort_order,
            draft_title: null,
            draft_content: null,
            draft_is_visible: null,
            draft_sort_order: null,
            has_unpublished_changes: false,
          })
          .eq('id', row.id);
      }
    }

    const { data: updated } = await db.from('homepage_sections').select('*').order('sort_order');

    await recordContentVersion({
      entityType: 'homepage_snapshot',
      entityId: 'homepage',
      entityLabel: 'Full Homepage Layout',
      action: 'publish',
      snapshot: { sections: updated ?? [] },
      admin: auth.admin,
    });

    revalidatePath('/');
    return NextResponse.json({ sections: updated ?? [] });
  }

  // Discard ALL pending homepage drafts
  if (body.action === 'discard_all') {
    await db
      .from('homepage_sections')
      .update({
        draft_title: null,
        draft_content: null,
        draft_is_visible: null,
        draft_sort_order: null,
        has_unpublished_changes: false,
      })
      .eq('has_unpublished_changes', true);

    const { data: updated } = await db.from('homepage_sections').select('*').order('sort_order');
    return NextResponse.json({ sections: updated ?? [] });
  }

  return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
}
