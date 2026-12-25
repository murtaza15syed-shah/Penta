import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  CheckCircle2,
  GraduationCap,
  FileCheck2,
  ListOrdered,
  Compass,
  HelpCircle,
  MessageCircle,
  ArrowRight,
  Building2,
  Award,
  BookOpen,
} from 'lucide-react';
import {
  getCourses,
  getDestinationBySlug,
  getScholarships,
  getSiteSettings,
  getUniversities,
} from '@/lib/content';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/whatsapp';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { getCourseImageUrl } from '@/lib/course-images';
import type { DestinationFaq } from '@/lib/types';

export const revalidate = 0;

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const dest = await getDestinationBySlug(params.slug);
  if (!dest) return { title: 'Destination Not Found' };
  return {
    title: `Study in ${dest.name}`,
    description: dest.short_description || dest.intro,
    alternates: { canonical: `/destinations/${dest.slug}` },
    openGraph: {
      title: `Study in ${dest.name} — PENTA Foreign Education`,
      description: dest.short_description || dest.intro,
      ...(dest.image_url ? { images: [{ url: dest.image_url }] } : {}),
    },
  };
}

export default async function DestinationDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const dest = await getDestinationBySlug(params.slug);
  if (!dest) notFound();

  const [settings, universities, allCourses, scholarships] = await Promise.all([
    getSiteSettings(),
    getUniversities({ destinationId: dest.id }),
    getCourses(),
    getScholarships({ country: dest.name }),
  ]);

  const waMessage = WHATSAPP_MESSAGES.destination(dest.name);
  const wa = buildWhatsAppLink(settings, waMessage);

  const content = dest.content || {};
  const whyStudy = Array.isArray(content.why_study) ? (content.why_study as string[]) : [];
  const educationSystem =
    typeof content.education_system === 'string' ? content.education_system : '';
  const admissionReqs = Array.isArray(content.admission_requirements)
    ? (content.admission_requirements as string[])
    : [];
  const applicationProcess = Array.isArray(content.application_process)
    ? (content.application_process as string[])
    : [];
  const studentGuidance =
    typeof content.student_guidance === 'string' ? content.student_guidance : '';
  const faqs = Array.isArray(content.faqs) ? (content.faqs as DestinationFaq[]) : [];

  const matchingCourses = allCourses.filter(
    (c) =>
      !c.destinations ||
      c.destinations.length === 0 ||
      c.destinations.some((d) => d.toLowerCase() === dest.name.toLowerCase())
  );

  return (
    <PublicLayout whatsAppMessage={waMessage}>
      <PageHero
        eyebrow="Study Destination Guide"
        title={`Study in ${dest.name}`}
        subtitle={dest.short_description}
        imageUrl={dest.image_url}
        badge={dest.is_sample ? 'Sample Guide — Confirm Official Rules' : undefined}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Study Destinations', href: '/destinations' },
          { label: dest.name },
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
              Discuss {dest.name} on WhatsApp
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
              Enquire About {dest.name}
            </RectangleButtons>
          )
        }
      />

      <div className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta grid gap-10 lg:grid-cols-3">
          {/* Main Column */}
          <div className="space-y-10 lg:col-span-2">
            {/* Country Introduction */}
            <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-2xl font-semibold text-navy-700">
                Overview of Studying in {dest.name}
              </h2>
              <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-charcoal">
                {dest.intro || dest.short_description}
              </p>

              {whyStudy.length > 0 && (
                <div className="mt-7">
                  <h3 className="text-lg font-semibold text-navy-700">
                    Why Study in {dest.name}?
                  </h3>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {whyStudy.map((reason, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 rounded-xl bg-offwhite p-3.5 text-sm text-charcoal"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* Education System */}
            {educationSystem && (
              <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50 text-navy-700">
                    <GraduationCap className="h-5 w-5" />
                  </span>
                  <h2 className="text-2xl font-semibold text-navy-700">
                    Education System Overview
                  </h2>
                </div>
                <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-charcoal">
                  {educationSystem}
                </p>
              </section>
            )}

            {/* Available Universities */}
            <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50 text-navy-700">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <h2 className="text-2xl font-semibold text-navy-700">
                    Universities in {dest.name}
                  </h2>
                </div>
                <Link
                  href={`/universities?destination=${dest.slug}`}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-navy-700 hover:text-gold-600"
                >
                  Full Directory <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {universities.length === 0 ? (
                <p className="mt-4 rounded-xl border border-dashed border-navy-200 bg-offwhite p-6 text-sm text-muted-foreground">
                  University listings for {dest.name} are being updated. Contact a PENTA consultant
                  for personalised university shortlisting tailored to your academic profile.
                </p>
              ) : (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {universities.map((u) => (
                    <Link
                      key={u.id}
                      href={`/universities/${u.slug}`}
                      className="group rounded-xl border border-navy-100 p-4 transition hover:border-gold-400 hover:bg-offwhite"
                    >
                      <h3 className="font-semibold text-navy-700 group-hover:text-gold-600">
                        {u.name}
                      </h3>
                      {u.city && (
                        <p className="mt-0.5 text-xs text-muted-foreground">{u.city}</p>
                      )}
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {u.description}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
              <p className="mt-4 text-xs text-muted-foreground">
                University listings are provided for informational guidance and do not imply an
                official agency partnership unless explicitly stated.
              </p>
            </section>

            {/* Popular Courses */}
            <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gold-100 text-gold-700">
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <h2 className="text-2xl font-semibold text-navy-700">Popular Courses</h2>
                </div>
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-navy-700 hover:text-gold-600"
                >
                  All Courses <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {matchingCourses.slice(0, 6).map((course) => (
                  <Link
                    key={course.id}
                    href={`/courses/${course.slug}`}
                    className="group flex items-center gap-3.5 overflow-hidden rounded-xl border border-navy-100 p-3 transition hover:border-gold-300 hover:bg-offwhite"
                  >
                    <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-navy-900">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getCourseImageUrl(course)}
                        alt={course.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold text-navy-700 group-hover:text-gold-700">
                        {course.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {course.description}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Scholarships */}
            <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gold-100 text-gold-700">
                    <Award className="h-5 w-5" />
                  </span>
                  <h2 className="text-2xl font-semibold text-navy-700">
                    Scholarships for {dest.name}
                  </h2>
                </div>
                <Link
                  href="/scholarships"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-navy-700 hover:text-gold-600"
                >
                  All Scholarships <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              {scholarships.length === 0 ? (
                <p className="mt-4 rounded-xl border border-dashed border-navy-200 bg-offwhite p-6 text-sm text-muted-foreground">
                  No verified scholarships are currently listed for {dest.name}. Scholarship
                  deadlines and criteria change each intake — ask a PENTA consultant or verify
                  official university websites for current options.
                </p>
              ) : (
                <div className="mt-5 space-y-3">
                  {scholarships.map((s) => (
                    <Link
                      key={s.id}
                      href={`/scholarships/${s.slug}`}
                      className="block rounded-xl border border-navy-100 p-4 transition hover:border-gold-300 hover:bg-offwhite"
                    >
                      <h3 className="font-semibold text-navy-700">{s.title}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {[s.university, s.funding].filter(Boolean).join(' • ')}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Admission Requirements & Application Process */}
            {(admissionReqs.length > 0 || applicationProcess.length > 0) && (
              <section className="grid gap-6 sm:grid-cols-2">
                {admissionReqs.length > 0 && (
                  <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
                    <div className="flex items-center gap-2.5">
                      <FileCheck2 className="h-5 w-5 text-gold-600" />
                      <h2 className="text-xl font-semibold text-navy-700">
                        General Admission Requirements
                      </h2>
                    </div>
                    <ul className="mt-4 space-y-2.5 text-sm text-charcoal">
                      {admissionReqs.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {applicationProcess.length > 0 && (
                  <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
                    <div className="flex items-center gap-2.5">
                      <ListOrdered className="h-5 w-5 text-gold-600" />
                      <h2 className="text-xl font-semibold text-navy-700">
                        General Application Process
                      </h2>
                    </div>
                    <ol className="mt-4 space-y-3 text-sm text-charcoal">
                      {applicationProcess.map((step, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-700 text-xs font-bold text-white">
                            {i + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </section>
            )}

            {/* Student Guidance */}
            {studentGuidance && (
              <section className="rounded-2xl border border-gold-200 bg-gold-50 p-6 sm:p-8">
                <div className="flex items-center gap-2.5">
                  <Compass className="h-5 w-5 text-gold-700" />
                  <h2 className="text-xl font-semibold text-navy-800">PENTA Student Guidance</h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-navy-800">{studentGuidance}</p>
              </section>
            )}

            {/* FAQs */}
            {faqs.length > 0 && (
              <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center gap-2.5">
                  <HelpCircle className="h-5 w-5 text-gold-600" />
                  <h2 className="text-2xl font-semibold text-navy-700">
                    Frequently Asked Questions
                  </h2>
                </div>
                <div className="mt-5 space-y-4">
                  {faqs.map((faq, idx) => (
                    <details
                      key={idx}
                      className="group rounded-xl border border-navy-100 bg-offwhite p-4"
                      open={idx === 0}
                    >
                      <summary className="cursor-pointer list-none font-semibold text-navy-700">
                        {faq.q}
                      </summary>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                        {faq.a}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sticky Consultation Sidebar */}
          <aside className="space-y-6">
            <div className="sticky top-24 space-y-6">
              <div className="rounded-2xl bg-navy-700 p-6 text-white shadow-lg">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
                  Personal Consultation
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-white">
                  Planning to study in {dest.name}?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-navy-100">
                  Talk to a PENTA consultant for honest guidance on universities, entry routes,
                  English tests and visa preparation.
                </p>
                <div className="mt-6 space-y-3">
                  {wa.configured ? (
                    <a
                      href={wa.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-95"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp About {dest.name}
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
                      Contact a Consultant
                    </RectangleButtons>
                  )}
                  <Link
                    href="/student-corner"
                    className="flex w-full items-center justify-center rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Free IELTS &amp; PTE Practice
                  </Link>
                </div>
                <p className="mt-4 text-xs text-navy-200">
                  Final admission and visa decisions always rest with universities and official
                  authorities.{' '}
                  <Link href="/study-guidance-disclaimer" className="underline hover:text-gold-300">
                    Read disclaimer
                  </Link>
                  .
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </PublicLayout>
  );
}
