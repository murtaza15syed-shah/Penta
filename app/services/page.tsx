import type { Metadata } from 'next';
import { MessageCircle } from 'lucide-react';
import { getServices, getSiteSettings } from '@/lib/content';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/whatsapp';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { ServicesShowcase } from '@/components/public/services-showcase';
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
          <ServicesShowcase
            services={services}
            tone="light"
            showAllServicesLink={false}
          />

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
