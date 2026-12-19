import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  AlertCircle,
  Calendar,
  MessageCircle,
  Award,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { getScholarshipBySlug, getSiteSettings } from '@/lib/content';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/whatsapp';
import { PublicLayout } from '@/components/public/public-layout';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { PageHero } from '@/components/public/page-hero';

export const revalidate = 0;

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const s = await getScholarshipBySlug(params.slug);
  if (!s) return { title: 'Scholarship Not Found' };
  return {
    title: s.title,
    description: s.description || `Details about ${s.title}.`,
    alternates: { canonical: `/scholarships/${s.slug}` },
  };
}

export default async function ScholarshipDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const scholarship = await getScholarshipBySlug(params.slug);
  if (!scholarship) notFound();

  const settings = await getSiteSettings();
  const waMsg = WHATSAPP_MESSAGES.scholarship(scholarship.title);
  const wa = buildWhatsAppLink(settings, waMsg);

  const today = new Date().toISOString().slice(0, 10);
  const isExpired = Boolean(scholarship.deadline && scholarship.deadline < today);

  return (
    <PublicLayout whatsAppMessage={waMsg}>
      <PageHero
        eyebrow={scholarship.country || 'Scholarship Opportunity'}
        title={scholarship.title}
        subtitle={scholarship.university || 'Verify official terms directly with the awarding body.'}
        badge={isExpired ? 'Application Deadline Passed' : scholarship.funding_type || undefined}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Scholarships', href: '/scholarships' },
          { label: scholarship.title },
        ]}
        actions={
          <>
            {scholarship.official_link && (
              <RectangleButtons
                variant="launch-button"
                mode="dark"
                hue={0}
                saturation={1}
                brightness={1}
                size="md"
                href={scholarship.official_link}
                external
              >
                Official Application Page
              </RectangleButtons>
            )}
            {wa.configured ? (
              <a
                href={wa.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-95"
              >
                <MessageCircle className="h-4 w-4" />
                Ask PENTA Consultant
              </a>
            ) : (
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Contact Us
              </Link>
            )}
          </>
        }
      />

      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {isExpired && (
              <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                <div>
                  <p className="font-semibold">This scholarship deadline ({scholarship.deadline}) has passed.</p>
                  <p className="mt-1">
                    Check the official website to see whether a new intake cycle has opened, or
                    speak with a PENTA consultant for upcoming alternatives.
                  </p>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-2xl font-semibold text-navy-700">Overview</h2>
              <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-charcoal">
                {scholarship.description}
              </p>

              {scholarship.eligibility && (
                <div className="mt-7 border-t border-navy-50 pt-6">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-gold-600" />
                    <h3 className="text-xl font-semibold text-navy-700">Eligibility Criteria</h3>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-charcoal">
                    {scholarship.eligibility}
                  </p>
                </div>
              )}

              {scholarship.funding && (
                <div className="mt-7 border-t border-navy-50 pt-6">
                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-gold-600" />
                    <h3 className="text-xl font-semibold text-navy-700">Funding Information</h3>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-charcoal">
                    {scholarship.funding}
                  </p>
                </div>
              )}
            </div>
          </div>

          <aside>
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-navy-700">Key Details</h3>
              <dl className="mt-4 space-y-3 text-sm">
                {scholarship.country && (
                  <div className="flex justify-between border-b border-navy-50 pb-2">
                    <dt className="text-muted-foreground">Country</dt>
                    <dd className="font-semibold text-navy-700">{scholarship.country}</dd>
                  </div>
                )}
                {scholarship.university && (
                  <div className="flex justify-between border-b border-navy-50 pb-2">
                    <dt className="text-muted-foreground">Institution</dt>
                    <dd className="text-right font-semibold text-navy-700">
                      {scholarship.university}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between border-b border-navy-50 pb-2">
                  <dt className="flex items-center gap-1 text-muted-foreground">
                    <Calendar className="h-4 w-4" /> Deadline
                  </dt>
                  <dd className={`font-semibold ${isExpired ? 'text-red-700' : 'text-navy-700'}`}>
                    {scholarship.deadline || 'Verify on official site'}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-4 w-4" /> Last Updated
                  </dt>
                  <dd className="text-xs text-muted-foreground">
                    {new Date(scholarship.last_updated).toLocaleDateString()}
                  </dd>
                </div>
              </dl>
              <p className="mt-5 rounded-xl bg-offwhite p-3.5 text-xs leading-relaxed text-muted-foreground">
                Scholarship terms, amounts and deadlines are subject to change by the awarding
                organisation. Always verify directly via the official link before applying.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </PublicLayout>
  );
}
