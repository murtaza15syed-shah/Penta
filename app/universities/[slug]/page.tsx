import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink, MapPin, MessageCircle, BookOpen, Globe } from 'lucide-react';
import { getCourses, getSiteSettings, getUniversityBySlug } from '@/lib/content';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/whatsapp';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

export const revalidate = 0;

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const u = await getUniversityBySlug(params.slug);
  if (!u) return { title: 'University Not Found' };
  return {
    title: u.name,
    description: u.description || `Explore ${u.name} with PENTA Foreign Education.`,
    alternates: { canonical: `/universities/${u.slug}` },
  };
}

export default async function UniversityDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const university = await getUniversityBySlug(params.slug);
  if (!university) notFound();

  const [settings, allCourses] = await Promise.all([getSiteSettings(), getCourses()]);
  const waMsg = WHATSAPP_MESSAGES.university(university.name);
  const wa = buildWhatsAppLink(settings, waMsg);

  const fields = university.study_fields ?? [];
  const relatedCourses = allCourses.filter(
    (c) =>
      fields.length > 0 &&
      fields.some(
        (f) =>
          f.toLowerCase() === c.field.toLowerCase() ||
          f.toLowerCase() === c.name.toLowerCase()
      )
  );

  const extra = (university.content ?? {}) as Record<string, unknown>;
  const overview = typeof extra.overview === 'string' ? extra.overview : '';
  const admissionNotes = typeof extra.admission_notes === 'string' ? extra.admission_notes : '';

  return (
    <PublicLayout whatsAppMessage={waMsg}>
      <PageHero
        eyebrow={
          university.destination
            ? university.destination.name
            : 'University Profile'
        }
        title={university.name}
        subtitle={
          university.city && university.destination
            ? `${university.city}, ${university.destination.name}`
            : university.destination?.name || 'International University Profile'
        }
        imageUrl={university.image_url || undefined}
        badge={university.is_featured ? 'Featured Listing' : undefined}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Universities', href: '/universities' },
          { label: university.name },
        ]}
        actions={
          <>
            {wa.configured ? (
              <a
                href={wa.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-95"
              >
                <MessageCircle className="h-4 w-4" />
                Enquire About This University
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
                Contact PENTA Consultant
              </RectangleButtons>
            )}
            {university.website_url && (
              <a
                href={university.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Official Website <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </>
        }
      />

      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta grid gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-4">
                {university.logo_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={university.logo_url}
                    alt={`${university.name} logo`}
                    className="h-16 w-16 rounded-xl border border-navy-100 object-contain p-2"
                  />
                )}
                <div>
                  <h2 className="text-2xl font-semibold text-navy-700">About {university.name}</h2>
                  {university.city && (
                    <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4 text-gold-600" />
                      {university.city}
                      {university.destination ? `, ${university.destination.name}` : ''}
                    </p>
                  )}
                </div>
              </div>
              <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-charcoal">
                {university.description}
              </p>
              {overview && (
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {overview}
                </p>
              )}
              {admissionNotes && (
                <div className="mt-6 rounded-xl bg-offwhite p-4">
                  <h3 className="text-sm font-semibold text-navy-700">General Admission Notes</h3>
                  <p className="mt-1.5 whitespace-pre-line text-sm text-muted-foreground">
                    {admissionNotes}
                  </p>
                </div>
              )}
            </div>

            {(fields.length > 0 || relatedCourses.length > 0) && (
              <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center gap-2.5">
                  <BookOpen className="h-5 w-5 text-gold-600" />
                  <h2 className="text-2xl font-semibold text-navy-700">Study Areas &amp; Courses</h2>
                </div>
                {fields.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {fields.map((f) => (
                      <span
                        key={f}
                        className="rounded-full bg-navy-50 px-3.5 py-1.5 text-xs font-semibold text-navy-700"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                )}
                {relatedCourses.length > 0 && (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {relatedCourses.map((c) => (
                      <Link
                        key={c.id}
                        href={`/courses/${c.slug}`}
                        className="rounded-xl border border-navy-100 p-4 transition hover:border-gold-300 hover:bg-offwhite"
                      >
                        <h3 className="text-sm font-semibold text-navy-700">{c.name}</h3>
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {c.description}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-navy-700">Quick Information</h3>
              <dl className="mt-4 space-y-3 text-sm">
                {university.destination && (
                  <div className="flex items-center justify-between border-b border-navy-50 pb-2">
                    <dt className="text-muted-foreground">Destination</dt>
                    <dd>
                      <Link
                        href={`/destinations/${university.destination.slug}`}
                        className="font-semibold text-navy-700 hover:text-gold-600"
                      >
                        {university.destination.name}
                      </Link>
                    </dd>
                  </div>
                )}
                {university.website_url && (
                  <div className="flex items-center justify-between border-b border-navy-50 pb-2">
                    <dt className="text-muted-foreground">Official Portal</dt>
                    <dd>
                      <a
                        href={university.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-navy-700 hover:text-gold-600"
                      >
                        <Globe className="h-3.5 w-3.5" /> Visit
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
              <p className="mt-5 rounded-xl bg-offwhite p-3.5 text-xs leading-relaxed text-muted-foreground">
                This profile is provided for student information only and does not imply an
                official representation agreement with PENTA unless explicitly verified. Always
                confirm tuition fees and entry requirements on the university&apos;s official
                website.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </PublicLayout>
  );
}
