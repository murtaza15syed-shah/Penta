import type { Metadata } from 'next';
import { getCourses, getSiteSettings } from '@/lib/content';
import { WHATSAPP_MESSAGES } from '@/lib/whatsapp';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { CoursesDirectory } from '@/components/public/directory-filters';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Courses & Study Programs',
  description:
    'Discover popular undergraduate, postgraduate and specialist study fields available to international students.',
  alternates: { canonical: '/courses' },
};

export default async function CoursesPage() {
  const [courses, settings] = await Promise.all([getCourses(), getSiteSettings()]);

  return (
    <PublicLayout whatsAppMessage={WHATSAPP_MESSAGES.general}>
      <PageHero
        eyebrow="Academic Programmes"
        title="Courses & Study Fields"
        subtitle="Explore undergraduate, postgraduate and emerging disciplines in demand worldwide, and find out which destinations align with your career ambitions."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Courses' }]}
      />

      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta">
          <CoursesDirectory courses={courses} settings={settings} />
        </div>
      </section>
    </PublicLayout>
  );
}
