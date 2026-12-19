import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Clock,
  ArrowRight,
  Info,
  BookOpen,
  Headphones,
  PenTool,
  Mic,
  CheckCircle2,
} from 'lucide-react';
import { getMockTests } from '@/lib/content';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { IeltsGeneratorClient } from '@/components/student-corner/ielts-generator-client';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'IELTS Mock Tests — British Council Academic Format',
  description:
    'Take free full-length 40-question IELTS Academic Reading (60 mins) and Listening (30 mins) mock tests following the British Council Computer-Delivered IELTS format, plus Writing and Speaking practice.',
  alternates: { canonical: '/student-corner/ielts' },
};

const OFFICIAL_MODULES = [
  {
    name: 'Listening',
    timing: '30 mins (+ 2 mins review)',
    structure: '4 Parts • 40 Questions',
    detail: 'Everyday dialogue, public monologue, academic discussion & university lecture',
    icon: Headphones,
  },
  {
    name: 'Academic Reading',
    timing: '60 minutes',
    structure: '3 Passages • 40 Questions',
    detail: 'TFNG, YNNG, Matching Headings/Info, MCQ & One-Word Summary Completion',
    icon: BookOpen,
  },
  {
    name: 'Academic Writing',
    timing: '60 minutes',
    structure: 'Task 1 (150w) & Task 2 (250w)',
    detail: 'Data/process summary & formal academic essay with band criteria feedback',
    icon: PenTool,
  },
  {
    name: 'Speaking',
    timing: '11–14 minutes',
    structure: 'Parts 1, 2 & 3',
    detail: 'Interview, 2-minute cue card monologue & abstract two-way discussion',
    icon: Mic,
  },
];

export default async function IeltsMockTestsPage() {
  const tests = await getMockTests('IELTS');

  return (
    <PublicLayout>
      <PageHero
        eyebrow="AI Student Corner • British Council IELTS Academic Format"
        title="Free IELTS Mock Tests"
        subtitle="Full-length Computer-Delivered IELTS Academic mock tests following the British Council 4-module structure and 40-question band conversion scale — modeled on Cambridge IELTS Academic difficulty, with zero registration required."
        badge="Free Guest Access • 40-Question Format"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Student Corner', href: '/student-corner' },
          { label: 'IELTS Mock Tests' },
        ]}
      />

      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta space-y-10">
          {/* Official British Council 4-Module Exam Overview */}
          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-100 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-700">
                  Official Exam Blueprint
                </p>
                <h2 className="mt-1 text-xl font-semibold text-navy-800 sm:text-2xl">
                  British Council IELTS Academic — 4-Module Format
                </h2>
              </div>
              <span className="rounded-full bg-navy-50 px-3.5 py-1 text-xs font-semibold text-navy-700">
                Cambridge Academic Difficulty Standard
              </span>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {OFFICIAL_MODULES.map((mod) => {
                const IconComp = mod.icon;
                return (
                  <div
                    key={mod.name}
                    className="rounded-xl border border-navy-100 bg-offwhite p-4"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-navy-700 text-gold-400">
                        <IconComp className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-navy-800">{mod.name}</h3>
                        <p className="text-[11px] font-semibold text-gold-700">{mod.timing}</p>
                      </div>
                    </div>
                    <p className="mt-2.5 text-xs font-semibold text-navy-700">{mod.structure}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {mod.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Unlimited Unique AI Mock Test Generator */}
          <IeltsGeneratorClient />

          {/* Interactive 40-Question Reading & Listening Mock Tests */}
          <div>
            <h2 className="mb-5 text-2xl font-semibold text-navy-800">
              Full-Length Computer-Delivered Practice Tests (Listening &amp; Reading)
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              {tests.map((test) => {
                const sourceRef = test.sections.find((s) => s.source_reference)?.source_reference;
                const isListening = test.category.toLowerCase().includes('listening');
                return (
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
                      <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-semibold text-gold-900">
                        {test.difficulty}
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-semibold text-navy-800">{test.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                      {test.description}
                    </p>
                    {sourceRef && (
                      <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-navy-700">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-gold-600" />
                        {sourceRef}
                      </p>
                    )}
                    <div className="mt-6 flex items-center justify-between border-t border-navy-50 pt-4">
                      <span className="text-xs text-muted-foreground">
                        {test.sections.length} {isListening ? 'Parts' : 'Passages'} • Band 1.0–9.0 Scale
                      </span>
                      <RectangleButtons
                        variant="launch-button"
                        mode="dark"
                        tone="navy"
                        size="sm"
                        href={`/student-corner/ielts/${test.slug}`}
                        trailingIcon={<ArrowRight className="h-3.5 w-3.5" />}
                      >
                        Start Full Test
                      </RectangleButtons>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Modules 3 & 4: Academic Writing & Speaking */}
          <div>
            <h2 className="mb-4 text-xl font-semibold text-navy-800">
              Complete All 4 Modules: Academic Writing &amp; Speaking
            </h2>
            <div className="grid gap-4 rounded-2xl border border-navy-100 bg-white p-6 sm:grid-cols-2">
              <Link
                href="/student-corner/writing"
                className="flex items-center justify-between rounded-xl bg-offwhite p-5 transition hover:bg-navy-50"
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gold-700">
                    Module 3 • 60 Minutes
                  </p>
                  <p className="mt-0.5 text-base font-semibold text-navy-800">
                    IELTS Academic Writing (Task 1 &amp; Task 2)
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Practice Task 1 visual reports &amp; Task 2 essays with Band descriptor feedback
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-gold-600" />
              </Link>
              <Link
                href="/student-corner/speaking"
                className="flex items-center justify-between rounded-xl bg-offwhite p-5 transition hover:bg-navy-50"
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gold-700">
                    Module 4 • 11–14 Minutes
                  </p>
                  <p className="mt-0.5 text-base font-semibold text-navy-800">
                    IELTS Speaking (Parts 1, 2 &amp; 3)
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Record spoken answers with live transcription and fluency/vocabulary evaluation
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-gold-600" />
              </Link>
            </div>
          </div>

          <p className="flex items-start gap-2 rounded-xl border border-navy-100 bg-white p-4 text-xs leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
            <span>
              <strong>Format &amp; Material Notice:</strong> Built-in PENTA mock tests follow the
              official British Council Computer-Delivered IELTS Academic structure and official
              40-question band conversion scale, using original practice passages and scripts modeled
              on Cambridge IELTS Academic Books 17–19 difficulty (to respect Cambridge University
              Press &amp; Assessment copyright). Administrators may also manage licensed classroom
              test sets via the Admin Dashboard. All scores are unofficial practice estimates.{' '}
              <Link href="/ai-disclaimer" className="underline">
                AI Practice Disclaimer
              </Link>
            </span>
          </p>
        </div>
      </section>
    </PublicLayout>
  );
}
