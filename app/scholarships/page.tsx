import type { Metadata } from 'next';
import { getScholarships, getSiteSettings } from '@/lib/content';
import { WHATSAPP_MESSAGES } from '@/lib/whatsapp';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { ScholarshipsDirectory } from '@/components/public/directory-filters';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Scholarships Directory',
  description:
    'Explore international scholarship opportunities, eligibility criteria, funding details and official application links.',
  alternates: { canonical: '/scholarships' },
};

export default async function ScholarshipsPage() {
  const [scholarships, settings] = await Promise.all([
    getScholarships(),
    getSiteSettings(),
  ]);

  return (
    <PublicLayout whatsAppMessage={WHATSAPP_MESSAGES.general}>
      <PageHero
        eyebrow="Financial Support & Awards"
        title="International Scholarships"
        subtitle="Browse scholarship listings by country and funding level. Eligibility, funding and deadlines are always governed by the official awarding institution."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Scholarships' }]}
      />

      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta">
          <ScholarshipsDirectory scholarships={scholarships} settings={settings} />
        </div>
      </section>
    </PublicLayout>
  );
}
