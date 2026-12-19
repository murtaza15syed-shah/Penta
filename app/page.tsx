import type { Metadata } from 'next';
import {
  getSiteSettings,
  getHomepageSections,
  getDestinations,
  getServices,
  getUniversities,
  getCourses,
  getScholarships,
  getPublishedTestimonials,
} from '@/lib/content';
import { getCurrentAdmin } from '@/lib/auth';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/whatsapp';
import { PublicLayout } from '@/components/public/public-layout';
import {
  Hero,
  DestinationsSection,
  WhySection,
  ServicesSection,
  UniversitiesSection,
  CoursesSection,
  ScholarshipsSection,
  HowSection,
  StoriesSection,
  AiCornerSection,
  CtaSection,
  CustomBlockSection,
} from '@/components/public/homepage-sections';

export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: settings.seo_title || `${settings.company_name} — ${settings.tagline}`,
    description: settings.seo_description,
    openGraph: {
      title: settings.seo_title || settings.company_name,
      description: settings.seo_description,
      type: 'website',
    },
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams?: { preview?: string };
}) {
  const wantsDraftPreview = searchParams?.preview === 'draft';
  const admin = wantsDraftPreview ? await getCurrentAdmin() : null;
  const previewDraft = Boolean(wantsDraftPreview && admin);

  const [
    settings,
    sections,
    destinations,
    services,
    universities,
    courses,
    scholarships,
    testimonials,
  ] = await Promise.all([
    getSiteSettings(),
    getHomepageSections({ previewDraft }),
    getDestinations(),
    getServices(),
    getUniversities({ featuredOnly: true }),
    getCourses(),
    getScholarships(),
    getPublishedTestimonials(),
  ]);

  const wa = buildWhatsAppLink(settings, WHATSAPP_MESSAGES.homepage);
  const waProps = { waHref: wa.href, waConfigured: wa.configured };

  const visible = sections.filter((s) => s.is_visible);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: settings.company_name,
    description: settings.seo_description,
    ...(settings.contact_email ? { email: settings.contact_email } : {}),
    ...(settings.contact_phone ? { telephone: settings.contact_phone } : {}),
    ...(settings.office_address
      ? { address: { '@type': 'PostalAddress', streetAddress: settings.office_address } }
      : {}),
  };

  return (
    <PublicLayout isHomepage whatsAppMessage={WHATSAPP_MESSAGES.homepage}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {previewDraft && (
        <div className="bg-gold-500 px-4 py-2 text-center text-xs font-semibold text-navy-900">
          Preview Mode — Showing unpublished homepage draft changes (visible only to signed-in administrators).
        </div>
      )}
      {visible.map((section) => {
        const key =
          section.section_type && section.section_type !== 'builtin'
            ? section.section_type
            : section.section_key;

        switch (key) {
          case 'hero':
            return <Hero key={section.id} section={section} {...waProps} />;
          case 'destinations':
            return (
              <DestinationsSection
                key={section.id}
                section={section}
                destinations={destinations}
              />
            );
          case 'why':
            return <WhySection key={section.id} section={section} />;
          case 'services':
            return <ServicesSection key={section.id} section={section} services={services} />;
          case 'universities':
            return (
              <UniversitiesSection
                key={section.id}
                section={section}
                universities={universities}
                settings={settings}
              />
            );
          case 'courses':
            return <CoursesSection key={section.id} section={section} courses={courses} />;
          case 'scholarships':
            return (
              <ScholarshipsSection
                key={section.id}
                section={section}
                scholarships={scholarships}
              />
            );
          case 'how':
            return <HowSection key={section.id} section={section} />;
          case 'stories':
            return (
              <StoriesSection
                key={section.id}
                section={section}
                testimonials={testimonials}
              />
            );
          case 'ai_corner':
            return <AiCornerSection key={section.id} section={section} />;
          case 'cta':
            return <CtaSection key={section.id} section={section} {...waProps} />;
          default:
            return <CustomBlockSection key={section.id} section={section} {...waProps} />;
        }
      })}
    </PublicLayout>
  );
}
