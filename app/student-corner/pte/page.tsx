import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock, ArrowRight, Info } from 'lucide-react';
import { getMockTests } from '@/lib/content';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { PteGeneratorClient } from '@/components/student-corner/pte-generator-client';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'PTE Mock Tests — Free Practice',
  description:
    'Attempt free PTE Academic Reading, Grammar and Listening practice mock tests online without signing in. Estimated 10–90 practice scoring.',
  alternates: { canonical: '/student-corner/pte' },
};

export default async function PteMockTestsPage() {
  const tests = await getMockTests('PTE');

  return (
    <PublicLayout>
      <PageHero
        eyebrow="AI Student Corner"
        title="Free PTE Academic Mock Tests"
        subtitle="Practice PTE-style Reading, Collocations, Grammar and Listening summary tasks with instant scoring on the 10–90 practice scale — free guest access."
        badge="Free Guest Access"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Student Corner', href: '/student-corner' },
          { label: 'PTE Mock Tests' },
        ]}
      />

      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta space-y-8">
          <PteGeneratorClient />

          <div className="grid gap-6 md:grid-cols-2">
            {tests.map((test) => (
              <div
                key={test.id}
                className="flex flex-col rounded-2xl border border-navy-100 bg-white p-7 shadow-sm transition hover:border-gold-400 hover:shadow-lg"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-navy-700 px-3 py-1 text-xs font-semibold text-white">
                    {test.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-offwhite px-3 py-1 text-xs font-semibold text-navy-700">
                    <Clock className="h-3.5 w-3.5 text-gold-600" /> {test.duration_minutes} mins
                  </span>
                  <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-semibold text-gold-800">
                    {test.difficulty}
                  </span>
                </div>
                <h2 className="mt-4 text-xl font-semibold text-navy-700">{test.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {test.description}
                </p>
                <div className="mt-6 flex items-center justify-between border-t border-navy-50 pt-4">
                  <span className="text-xs text-muted-foreground">
                    {test.sections.length} Parts • Instant 10–90 Estimate
                  </span>
                  <RectangleButtons
                    variant="launch-button"
                    mode="dark"
                    tone="navy"
                    size="sm"
                    href={`/student-corner/pte/${test.slug}`}
                    trailingIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  >
                    Start Test
                  </RectangleButtons>
                </div>
              </div>
            ))}
          </div>

          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <Info className="h-4 w-4 shrink-0 text-gold-600" />
            PTE practice scores (10–90 scale) are unofficial practice estimates only and not official
            Pearson PTE Academic results.{' '}
            <Link href="/ai-disclaimer" className="underline">
              AI Practice Disclaimer
            </Link>
          </p>
        </div>
      </section>
    </PublicLayout>
  );
}
