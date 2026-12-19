import type { Metadata } from 'next';
import { getDestinations, getSiteSettings, getUniversities } from '@/lib/content';
import { WHATSAPP_MESSAGES } from '@/lib/whatsapp';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { UniversitiesDirectory } from '@/components/public/directory-filters';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Universities Directory',
  description:
    'Search and filter international universities by destination and study field with PENTA Foreign Education.',
  alternates: { canonical: '/universities' },
};

export default async function UniversitiesPage({
  searchParams,
}: {
  searchParams?: { destination?: string };
}) {
  const [universities, destinations, settings] = await Promise.all([
    getUniversities(),
    getDestinations(),
    getSiteSettings(),
  ]);

  return (
    <PublicLayout whatsAppMessage={WHATSAPP_MESSAGES.general}>
      <PageHero
        eyebrow="University Discovery"
        title="International Universities"
        subtitle="Explore universities across popular study destinations. Filter by country or study field, and speak with our consultants to build a shortlist suited to your profile."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Universities' }]}
      />

      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta">
          <UniversitiesDirectory
            universities={universities}
            destinations={destinations}
            settings={settings}
            initialDestination={searchParams?.destination || ''}
          />
        </div>
      </section>
    </PublicLayout>
  );
}
