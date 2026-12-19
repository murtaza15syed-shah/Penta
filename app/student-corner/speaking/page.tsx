import type { Metadata } from 'next';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { SpeakingPracticeClient } from '@/components/student-corner/speaking-practice-client';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'AI Speaking Practice — IELTS & PTE',
  description:
    'Record spoken answers to IELTS and PTE prompts for secure transcription and estimated feedback on fluency, vocabulary and grammar.',
  alternates: { canonical: '/student-corner/speaking' },
};

export default function SpeakingPracticePage() {
  return (
    <PublicLayout>
      <PageHero
        eyebrow="AI Student Corner"
        title="AI Speaking Practice"
        subtitle="Record spoken responses directly in your browser for secure transcription and constructive feedback on fluency, vocabulary, grammar and clarity."
        badge="Unofficial Practice Estimate"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Student Corner', href: '/student-corner' },
          { label: 'Speaking Practice' },
        ]}
      />
      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta">
          <SpeakingPracticeClient />
        </div>
      </section>
    </PublicLayout>
  );
}
