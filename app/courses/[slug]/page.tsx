import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Clock, GraduationCap, Globe2, MessageCircle, Building2 } from 'lucide-react';
import {
  getCourseBySlug,
  getDestinations,
  getSiteSettings,
  getUniversities,
} from '@/lib/content';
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
  const course = await getCourseBySlug(params.slug);
  if (!course) return { title: 'Course Not Found' };
  return {
    title: `${course.name} — Study Abroad`,
    description: course.description,
    alternates: { canonical: `/courses/${course.slug}` },
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const course = await getCourseBySlug(params.slug);
  if (!course) notFound();

  const [settings, destinations, universities] = await Promise.all([
    getSiteSettings(),
    getDestinations(),
    getUniversities(),
  ]);

  const waMsg = WHATSAPP_MESSAGES.course(course.name);
  const wa = buildWhatsAppLink(settings, waMsg);

  const relatedDestinations = destinations.filter((d) =>
    (course.destinations ?? []).some(
      (name) => name.toLowerCase() === d.name.toLowerCase() || name.toLowerCase() === d.slug
    )
  );

  const relatedUniversities = universities.filter((u) =>
    (u.study_fields ?? []).some(
      (f) =>
        f.toLowerCase() === course.field.toLowerCase() ||
        f.toLowerCase() === course.name.toLowerCase()
    )
  );

  const extra = (course.content ?? {}) as Record<string, unknown>;
  const overview = typeof extra.overview === 'string' ? extra.overview : '';
  const entryNotes = typeof extra.entry_requirements === 'string' ? extra.entry_requirements : '';
  const careers = Array.isArray(extra.career_paths) ? (extra.career_paths as string[]) : [];

  return (
    <PublicLayout whatsAppMessage={waMsg}>
      <PageHero
        eyebrow={course.field || 'Study Programme'}
        title={course.name}
        subtitle={course.description}
        badge={course.study_level || 'Undergraduate & Postgraduate'}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Courses', href: '/courses' },
          { label: course.name },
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
              Discuss {course.name} on WhatsApp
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
              Enquire About {course.name}
            </RectangleButtons>
          )
        }
      />

      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta grid gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <InteractiveIconBadge
                  name={course.icon}
                  badgeClassName="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gold-100 text-gold-700"
                  iconClassName="h-6 w-6"
                />
                <div>
                  <h2 className="text-2xl font-semibold text-navy-700">Programme Overview</h2>
                  <p className="text-sm text-muted-foreground">{course.field}</p>
                </div>
              </div>
              <p className="mt-5 text-base leading-relaxed text-charcoal">
                {overview || course.description}
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-offwhite p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-navy-600">
                    <GraduationCap className="h-4 w-4 text-gold-600" />
                    Study Levels
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-navy-800">
                    {course.study_level || 'Undergraduate & Postgraduate'}
                  </p>
                </div>
                <div className="rounded-xl bg-offwhite p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-navy-600">
                    <Clock className="h-4 w-4 text-gold-600" />
                    Typical Duration
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-navy-800">
                    {course.duration || '3–4 years (UG) / 1–2 years (PG)'}
                  </p>
                </div>
              </div>

              {entryNotes && (
                <div className="mt-6 border-t border-navy-50 pt-5">
                  <h3 className="text-base font-semibold text-navy-700">General Entry Guidance</h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                    {entryNotes}
                  </p>
                </div>
              )}

              {careers.length > 0 && (
                <div className="mt-6 border-t border-navy-50 pt-5">
                  <h3 className="text-base font-semibold text-navy-700">Common Career Directions</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {careers.map((career, i) => (
                      <span
                        key={i}
                        className="rounded-full bg-navy-50 px-3 py-1 text-xs font-medium text-navy-700"
                      >
                        {career}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {relatedDestinations.length > 0 && (
              <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center gap-2.5">
                  <Globe2 className="h-5 w-5 text-gold-600" />
                  <h2 className="text-2xl font-semibold text-navy-700">
                    Popular Destinations for {course.name}
                  </h2>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {relatedDestinations.map((d) => (
                    <Link
                      key={d.id}
                      href={`/destinations/${d.slug}`}
                      className="flex items-center gap-3 rounded-xl border border-navy-100 p-4 transition hover:border-gold-300 hover:bg-offwhite"
                    >
                      <div>
                        <h3 className="text-sm font-semibold text-navy-700">{d.name}</h3>
                        <p className="text-xs text-muted-foreground">View country guide →</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {relatedUniversities.length > 0 && (
              <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center gap-2.5">
                  <Building2 className="h-5 w-5 text-gold-600" />
                  <h2 className="text-2xl font-semibold text-navy-700">Related Universities</h2>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {relatedUniversities.map((u) => (
                    <Link
                      key={u.id}
                      href={`/universities/${u.slug}`}
                      className="rounded-xl border border-navy-100 p-4 transition hover:border-gold-300 hover:bg-offwhite"
                    >
                      <h3 className="text-sm font-semibold text-navy-700">{u.name}</h3>
                      {u.destination && (
                        <p className="mt-1 text-xs text-gold-700">
                          {u.destination.name}
                        </p>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside>
            <div className="sticky top-24 rounded-2xl bg-navy-700 p-6 text-white shadow-lg">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
                Course Guidance
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-white">
                Interested in {course.name}?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-navy-100">
                Get personalised guidance on matching universities, entry requirements, tuition
                ranges and English proficiency tests.
              </p>
              <div className="mt-6 space-y-3">
                {wa.configured ? (
                  <a
                    href={wa.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white transition hover:brightness-95"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Ask on WhatsApp
                  </a>
                ) : (
                  <RectangleButtons
                    variant="launch-button"
                    mode="dark"
                    hue={0}
                    saturation={1}
                    brightness={1}
                    size="md"
                    fullWidth
                    href="/contact"
                  >
                    Contact PENTA
                  </RectangleButtons>
                )}
                <Link
                  href="/courses"
                  className="flex w-full items-center justify-center rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Browse All Courses
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </PublicLayout>
  );
}
