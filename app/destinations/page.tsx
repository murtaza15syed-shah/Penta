import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Globe2, MessageCircle } from 'lucide-react';
import { getDestinations, getSiteSettings } from '@/lib/content';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/whatsapp';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { InteractiveDestinationCard } from '@/components/public/interactive-icon-badge';
import { HorizontalScrollStrip } from '@/components/public/horizontal-scroll-strip';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Study Destinations',
  description:
    'Explore top international study destinations for Pakistani students — UK, USA, Canada, Australia, Europe, Germany, New Zealand and more.',
  alternates: { canonical: '/destinations' },
};

export default async function DestinationsPage() {
  const [destinations, settings] = await Promise.all([
    getDestinations(),
    getSiteSettings(),
  ]);
  const wa = buildWhatsAppLink(settings, WHATSAPP_MESSAGES.general);

  return (
    <PublicLayout whatsAppMessage={WHATSAPP_MESSAGES.general}>
      <PageHero
        eyebrow="Global Study Guide"
        title="Study Destinations"
        subtitle="Compare education systems, entry requirements, universities and scholarship routes across the world's leading destinations for international students."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Study Destinations' }]}
      />

      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta">
          {destinations.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-12 text-center">
              <Globe2 className="mx-auto h-10 w-10 text-navy-300" />
              <h2 className="mt-4 text-xl font-semibold text-navy-700">
                Destinations Coming Soon
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Study destination guides will appear here once published by PENTA.
              </p>
            </div>
          ) : (
            <HorizontalScrollStrip ariaLabel="Study Destinations" tone="light">
              {destinations.map((dest) => (
                <InteractiveDestinationCard
                  key={dest.id}
                  href={`/destinations/${dest.slug}`}
                  className="flex w-[285px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-sm hover:border-gold-300 sm:w-[320px] lg:w-[340px]"
                >
                  <div className="relative h-48 w-full overflow-hidden bg-navy-800">
                    {dest.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={dest.image_url}
                        alt={`Study in ${dest.name}`}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-navy-700 to-navy-900 text-gold-400">
                        <Globe2 className="h-12 w-12" aria-hidden="true" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-900/70 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-4 inline-flex items-center rounded-full bg-white/95 px-3.5 py-1 text-sm font-semibold text-navy-800 shadow-sm">
                      {dest.name}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                      {dest.short_description || dest.intro}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 group-hover:text-gold-600">
                      Explore {dest.name} Guide
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </InteractiveDestinationCard>
              ))}
            </HorizontalScrollStrip>
          )}

          <div className="mt-14 rounded-2xl bg-navy-700 p-8 text-white sm:p-10">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-semibold text-white sm:text-3xl">
                  Unsure which country best fits your profile and budget?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-navy-100 sm:text-base">
                  Speak with a PENTA consultant for honest, tailored guidance comparing tuition,
                  entry pathways and post-study options.
                </p>
              </div>
              {wa.configured ? (
                <a
                  href={wa.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-95"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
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
                  className="shrink-0"
                >
                  Speak With a Consultant
                </RectangleButtons>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
