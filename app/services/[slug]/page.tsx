import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2, MessageCircle, ArrowRight } from 'lucide-react';
import { getServiceBySlug, getServices, getSiteSettings } from '@/lib/content';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/whatsapp';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { InteractiveIconBadge } from '@/components/public/interactive-icon-badge';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

export const revalidate = 0;

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const s = await getServiceBySlug(params.slug);
  if (!s) return { title: 'Service Not Found' };
  return {
    title: s.title,
    description: s.short_description,
    alternates: { canonical: `/services/${s.slug}` },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const service = await getServiceBySlug(params.slug);
  if (!service) notFound();

  const [settings, allServices] = await Promise.all([getSiteSettings(), getServices()]);
  const waMsg = WHATSAPP_MESSAGES.service(service.title);
  const wa = buildWhatsAppLink(settings, waMsg);

  const c = service.content || {};
  const expect = typeof c.expect === 'string' ? c.expect : '';
  const howWeHelp = typeof c.how_we_help === 'string' ? c.how_we_help : '';
  const highlights = Array.isArray(c.highlights) ? (c.highlights as string[]) : [];

  const otherServices = allServices.filter((s) => s.slug !== service.slug);

  return (
    <PublicLayout whatsAppMessage={waMsg}>
      <PageHero
        eyebrow="PENTA Consultancy Service"
        title={service.title}
        subtitle={service.short_description}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Our Services', href: '/services' },
          { label: service.title },
        ]}
        actions={
          wa.configured ? (
            <a
              href={wa.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-95"
            >
              <MessageCircle className="h-4 w-4" />
              Ask About {service.title}
            </a>
          ) : (
            <RectangleButtons
              variant="launch-button"
              mode="dark"
              hue={0}
              saturation={1}
              brightness={1}
              size="md"
              href="/contact"
            >
              Contact PENTA
            </RectangleButtons>
          )
        }
      />

      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <InteractiveIconBadge
                  name={service.icon}
                  badgeClassName="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy-700 text-gold-400"
                  iconClassName="h-6 w-6"
                />
                <h2 className="text-2xl font-semibold text-navy-700">What You Can Expect</h2>
              </div>
              <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-charcoal">
                {expect || service.short_description}
              </p>

              {howWeHelp && (
                <div className="mt-6 border-t border-navy-50 pt-6">
                  <h3 className="text-xl font-semibold text-navy-700">How PENTA Guides You</h3>
                  <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-charcoal">
                    {howWeHelp}
                  </p>
                </div>
              )}

              {highlights.length > 0 && (
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {highlights.map((h, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 rounded-xl bg-offwhite p-3.5 text-sm text-charcoal"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}

              <p className="mt-6 rounded-xl bg-offwhite p-4 text-xs leading-relaxed text-muted-foreground">
                Transparency note: PENTA provides independent guidance and application support.
                Admission offers, scholarship awards and student visa outcomes are always decided by
                universities and official immigration authorities.
              </p>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-navy-700">Other PENTA Services</h3>
              <ul className="mt-4 space-y-2">
                {otherServices.map((s) => (
                  <li key={s.id}>
                    <Link
                      href={`/services/${s.slug}`}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-charcoal transition hover:bg-offwhite hover:text-navy-700"
                    >
                      <span>{s.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-gold-600" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </PublicLayout>
  );
}
