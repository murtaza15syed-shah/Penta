import type { Metadata } from 'next';
import { isAiConfigured } from '@/lib/ai';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { WritingPracticeClient } from '@/components/student-corner/writing-practice-client';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'AI Writing Practice — IELTS & PTE',
  description:
    'Practice IELTS and PTE essays with structured AI feedback on grammar, vocabulary, coherence and estimated band/score.',
  alternates: { canonical: '/student-corner/writing' },
};

export default function WritingPracticePage() {
  return (
    <PublicLayout>
      <PageHero
        eyebrow="AI Student Corner"
        title="AI Writing Practice"
        subtitle="Draft IELTS Task 2 essays or PTE writing responses and receive grammar fixes, academic vocabulary upgrades and estimated practice feedback."
        badge="Unofficial Practice Estimate"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Student Corner', href: '/student-corner' },
          { label: 'Writing Practice' },
        ]}
      />
      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta">
          <WritingPracticeClient aiConfigured={isAiConfigured()} />
        </div>
      </section>
    </PublicLayout>
  );
}
