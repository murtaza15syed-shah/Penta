import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { isAiConfigured } from '@/lib/ai';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = getSupabaseAdmin();

  const [
    destinationsRes,
    universitiesRes,
    coursesRes,
    scholarshipsRes,
    servicesRes,
    pagesRes,
    testimonialsRes,
    mediaRes,
    enquiriesRes,
    tickerRes,
    settingsRes,
    draftSectionsRes,
    recentVersionsRes,
  ] = await Promise.all([
    db.from('destinations').select('id', { count: 'exact', head: true }),
    db.from('universities').select('id', { count: 'exact', head: true }),
    db.from('courses').select('id', { count: 'exact', head: true }),
    db.from('scholarships').select('id', { count: 'exact', head: true }),
    db.from('services').select('id', { count: 'exact', head: true }),
    db.from('pages_content').select('id', { count: 'exact', head: true }).eq('is_published', true),
    db.from('testimonials').select('id', { count: 'exact', head: true }).eq('is_published', true),
    db.from('media_assets').select('id', { count: 'exact', head: true }),
    db.from('contact_enquiries').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    db.from('website_ticker').select('is_enabled, message').eq('id', 1).maybeSingle(),
    db.from('site_settings').select('whatsapp_number, company_name, updated_at').eq('id', 1).maybeSingle(),
    db.from('homepage_sections').select('id', { count: 'exact', head: true }).eq('has_unpublished_changes', true),
    db.from('content_versions').select('*').order('created_at', { ascending: false }).limit(12),
  ]);

  return NextResponse.json({
    counts: {
      destinations: destinationsRes.count ?? 0,
      universities: universitiesRes.count ?? 0,
      courses: coursesRes.count ?? 0,
      scholarships: scholarshipsRes.count ?? 0,
      services: servicesRes.count ?? 0,
      publishedPages: pagesRes.count ?? 0,
      publishedTestimonials: testimonialsRes.count ?? 0,
      mediaAssets: mediaRes.count ?? 0,
      newEnquiries: enquiriesRes.count ?? 0,
      unpublishedHomepageSections: draftSectionsRes.count ?? 0,
    },
    status: {
      databaseConnected: true,
      whatsappConfigured: Boolean(settingsRes.data?.whatsapp_number?.trim()),
      tickerEnabled: Boolean(tickerRes.data?.is_enabled),
      aiConfigured: isAiConfigured(),
      companyName: settingsRes.data?.company_name || 'PENTA Foreign Education',
      lastSettingsUpdate: settingsRes.data?.updated_at || null,
    },
    recentChanges: recentVersionsRes.data ?? [],
  });
}
