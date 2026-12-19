import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { recordContentVersion } from '@/lib/versions';

const TABLE_BY_ENTITY: Record<string, string> = {
  homepage_section: 'homepage_sections',
  destination: 'destinations',
  university: 'universities',
  course: 'courses',
  scholarship: 'scholarships',
  service: 'services',
  testimonial: 'testimonials',
  page: 'pages_content',
  blog_post: 'blog_posts',
  ticker: 'website_ticker',
  site_settings: 'site_settings',
};

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdmin(['super_admin', 'admin']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = getSupabaseAdmin();
  const { data: version } = await db
    .from('content_versions')
    .select('*')
    .eq('id', params.id)
    .maybeSingle();

  if (!version) {
    return NextResponse.json({ error: 'Version record not found.' }, { status: 404 });
  }

  const snapshot = version.snapshot as Record<string, unknown>;

  if (version.entity_type === 'homepage_snapshot' && Array.isArray(snapshot.sections)) {
    for (const sec of snapshot.sections as Record<string, unknown>[]) {
      const { id, section_key, title, content, sort_order, is_visible, section_type, background_tone } = sec;
      await db.from('homepage_sections').upsert(
        {
          id,
          section_key,
          title,
          content,
          sort_order,
          is_visible,
          section_type: section_type || 'builtin',
          background_tone: background_tone || 'auto',
          draft_title: null,
          draft_content: null,
          draft_is_visible: null,
          draft_sort_order: null,
          has_unpublished_changes: false,
        },
        { onConflict: 'id' }
      );
    }
    await recordContentVersion({
      entityType: 'homepage_snapshot',
      entityId: 'homepage',
      entityLabel: 'Restored Homepage Layout',
      action: 'restore',
      snapshot,
      admin: auth.admin,
    });
    revalidatePath('/', 'layout');
    return NextResponse.json({ ok: true });
  }

  const table = TABLE_BY_ENTITY[version.entity_type];
  if (!table) {
    return NextResponse.json(
      { error: `Restore is not supported for ${version.entity_type}.` },
      { status: 400 }
    );
  }

  const cleanSnapshot = { ...snapshot };
  delete cleanSnapshot.destination; // joined relation if university
  delete cleanSnapshot.updated_at;

  const conflictCol =
    table === 'site_settings' || table === 'website_ticker' ? 'id' : 'id';

  const { error } = await db
    .from(table)
    .upsert(cleanSnapshot, { onConflict: conflictCol });

  if (error) {
    return NextResponse.json({ error: `Could not restore version: ${error.message}` }, { status: 500 });
  }

  await recordContentVersion({
    entityType: version.entity_type,
    entityId: version.entity_id,
    entityLabel: `${version.entity_label} (Restored)`,
    action: 'restore',
    snapshot: cleanSnapshot,
    admin: auth.admin,
  });

  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true });
}
