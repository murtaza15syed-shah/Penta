import type { Metadata } from 'next';
import Link from 'next/link';
import { UserCheck, Info } from 'lucide-react';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { AiCornerShowcase, type AiCornerItem } from '@/components/public/ai-corner-showcase';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { WHATSAPP_MESSAGES } from '@/lib/whatsapp';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'AI Student Corner — Free IELTS & PTE Practice',
  description:
    'Attempt free IELTS and PTE mock tests without logging in, practice writing and speaking with AI feedback, and chat with the PENTA AI Study Abroad Assistant.',
  alternates: { canonical: '/student-corner' },
};

const TOOLS: AiCornerItem[] = [
  {
    title: 'IELTS Mock Tests',
    href: '/student-corner/ielts',
    icon: 'file-check',
    badge: 'Guest Access · Timed',
    description:
      'Practice IELTS Academic Reading and Listening sections with timers, instant auto-scoring, estimated band feedback and detailed answer explanations.',
  },
  {
    title: 'PTE Mock Tests',
    href: '/student-corner/pte',
    icon: 'headphones',
    badge: 'Guest Access · 10–90 Scale',
    description:
      'Attempt PTE Academic Reading, Grammar and Listening comprehension practice sets with automated scoring and targeted improvement advice.',
  },
  {
    title: 'AI Writing Practice',
    href: '/student-corner/writing',
    icon: 'pen-tool',
    badge: 'IELTS & PTE Tasks',
    description:
      'Write essays or summaries and receive structured AI feedback on grammar, academic vocabulary, coherence and estimated practice band/score.',
  },
  {
    title: 'AI Speaking Practice',
    href: '/student-corner/speaking',
    icon: 'mic',
    badge: 'Mic Recording + Feedback',
    description:
      'Record spoken responses to IELTS cue cards or PTE prompts for secure transcription and feedback on fluency, vocabulary, grammar and clarity.',
  },
  {
    title: 'AI Study Abroad Assistant',
    href: '/student-corner/assistant',
    icon: 'bot',
    badge: '24/7 Study Guidance',
    description:
      'Ask questions about study destinations, courses, scholarships and general admission steps, grounded in PENTA information with easy human hand-off.',
  },
  {
    title: 'Track Your Progress',
    href: '/student-corner/account',
    icon: 'sparkles',
    badge: '100% Optional',
    description:
      'You can try every mock test as a guest. Create a free optional student account if you would like to save your mock test scores and AI writing/speaking history.',
  },
];

export default function StudentCornerPage() {
  return (
    <PublicLayout whatsAppMessage={WHATSAPP_MESSAGES.general}>
      <PageHero
        eyebrow="Free Student Preparation Hub"
        title="AI Student Corner"
        subtitle="Build confidence for your international study journey with free IELTS and PTE mock tests, AI writing & speaking practice, and our study-abroad assistant."
        badge="No Account Required"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'AI Student Corner' }]}
        actions={
          <>
            <RectangleButtons
              variant="launch-button"
              mode="dark"
              hue={0}
              saturation={1}
              brightness={1}
              size="md"
              href="/student-corner/ielts"
            >
              Start Free IELTS Mock Test
            </RectangleButtons>
            <Link
              href="/student-corner/account"
              className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <UserCheck className="h-4 w-4" />
              Save Progress (Optional Account)
            </Link>
          </>
        }
      />

      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta space-y-10">
          <AiCornerShowcase
            items={TOOLS}
            tone="light"
            showFullCornerLink={false}
            showDisclaimerNote={false}
          />

          {/* Mandatory AI Practice Disclaimer */}
          <div className="flex items-start gap-3 rounded-2xl border border-navy-200 bg-white p-6 text-sm text-charcoal shadow-sm">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
            <div>
              <h3 className="font-semibold text-navy-700">AI Practice Disclaimer</h3>
              <p className="mt-1 leading-relaxed text-muted-foreground">
                All IELTS and PTE scores, band estimates and AI evaluations generated in PENTA&apos;s
                AI Student Corner are <strong>unofficial practice estimates only</strong> — they are
                not official IELTS or Pearson PTE examination results. Always confirm official
                admission and visa rules with universities and a human PENTA consultant.{' '}
                <Link href="/ai-disclaimer" className="font-semibold text-navy-700 underline hover:text-gold-600">
                  Read full AI Practice Disclaimer
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
