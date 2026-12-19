import Link from 'next/link';
import { AlertTriangle, FileText } from 'lucide-react';
import { getPageBySlug } from '@/lib/content';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';

const LEGAL_NAV = [
  { slug: 'privacy-policy', label: 'Privacy Policy' },
  { slug: 'terms', label: 'Terms & Conditions' },
  { slug: 'cookie-policy', label: 'Cookie Policy' },
  { slug: 'ai-disclaimer', label: 'AI Practice Disclaimer' },
  { slug: 'study-guidance-disclaimer', label: 'Study Guidance Disclaimer' },
];

export async function LegalDocumentPage({ slug }: { slug: string }) {
  const page = await getPageBySlug(slug);
  const c = (page?.content ?? {}) as Record<string, unknown>;
  const draftNotice = typeof c.draft_notice === 'string' ? c.draft_notice : '';
  const lastReviewed = typeof c.last_reviewed === 'string' ? c.last_reviewed : '';
  const sections = Array.isArray(c.sections)
    ? (c.sections as Array<{ heading: string; body: string }>)
    : [];

  return (
    <PublicLayout>
      <PageHero
        eyebrow="Legal & Disclaimers"
        title={page?.title || 'Legal Notice'}
        subtitle={page?.subtitle || ''}
        badge={page?.is_sample ? 'Editable Draft' : undefined}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: page?.title || 'Legal' }]}
      />

      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta grid gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="sticky top-24 rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-navy-600">
                <FileText className="h-4 w-4 text-gold-600" />
                Legal Documents
              </div>
              <nav aria-label="Legal documents" className="mt-4 space-y-1">
                {LEGAL_NAV.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/${item.slug}`}
                    className={`block rounded-lg px-3 py-2 text-sm transition ${
                      item.slug === slug
                        ? 'bg-navy-700 font-semibold text-white'
                        : 'text-charcoal hover:bg-offwhite hover:text-navy-700'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </aside>

          <article className="space-y-6 lg:col-span-9">
            {draftNotice && (
              <div className="flex items-start gap-3 rounded-2xl border border-gold-300 bg-gold-50 p-5 text-sm text-navy-900">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" />
                <div>
                  <p className="font-medium">{draftNotice}</p>
                  {lastReviewed && (
                    <p className="mt-1 text-xs text-navy-700/80">Status: {lastReviewed}</p>
                  )}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-navy-100 bg-white p-7 shadow-sm sm:p-10">
              <div className="space-y-7">
                {sections.map((sec, idx) => (
                  <section key={idx} className="space-y-2">
                    <h2 className="text-xl font-semibold text-navy-700">{sec.heading}</h2>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-charcoal sm:text-base">
                      {sec.body}
                    </p>
                  </section>
                ))}
              </div>
            </div>
          </article>
        </div>
      </section>
    </PublicLayout>
  );
}
