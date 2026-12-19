import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { getServices, getSiteSettings } from '@/lib/content';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/whatsapp';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { InteractiveLinkCard } from '@/components/public/interactive-icon-badge';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Our Services',
  description:
    'Discover PENTA Foreign Education consultancy services: counselling, university & course selection, application support, scholarship, visa and pre-departure guidance.',
  alternates: { canonical: '/services' },
};

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([getServices(), getSiteSettings()]);
  const wa = buildWhatsAppLink(settings, WHATSAPP_MESSAGES.general);

  return (
    <PublicLayout whatsAppMessage={WHATSAPP_MESSAGES.general}>
      <PageHero
        eyebrow="Consultancy Services"
        title="How PENTA Supports Your Study Abroad Journey"
        subtitle="Personal, honest guidance from your very first question through university selection, applications, visa preparation and pre-departure planning."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Our Services' }]}
      />

      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <InteractiveLinkCard
                key={s.id}
                href={`/services/${s.slug}`}
                icon={s.icon}
                badgeClassName="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy-700 text-gold-400"
                iconClassName="h-6 w-6"
                cardClassName="flex flex-col rounded-2xl border border-navy-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:border-gold-300 hover:shadow-lg"
              >
                <h2 className="mt-5 text-xl font-semibold text-navy-700 group-hover:text-gold-600">
                  {s.title}
                </h2>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {s.short_description}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 group-hover:text-gold-600">
                  Learn More <ArrowRight className="h-4 w-4" />
                </span>
              </InteractiveLinkCard>
            ))}
          </div>

          <div className="mt-14 rounded-2xl border border-navy-100 bg-white p-8 text-center shadow-sm">
            <h2 className="text-2xl font-semibold text-navy-700">
              Need help deciding where to begin?
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
              Start a conversation with a PENTA consultant. We provide transparent advice and never
              make unrealistic guarantees.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              {wa.configured ? (
                <a
                  href={wa.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-95"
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
                >
                  Contact Us
                </RectangleButtons>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
