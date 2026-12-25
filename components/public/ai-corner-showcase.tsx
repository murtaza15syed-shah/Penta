'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  FileCheck2,
  Headphones,
  Mic,
  PenTool,
  Send,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { HorizontalScrollStrip } from '@/components/public/horizontal-scroll-strip';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

export interface AiCornerItem {
  id?: string;
  icon: string;
  title: string;
  description: string;
  href: string;
  badge?: string;
}

interface AiCornerShowcaseProps {
  items: AiCornerItem[];
  tone?: 'light' | 'white' | 'navy';
  showFullCornerLink?: boolean;
  showDisclaimerNote?: boolean;
}

type ToolKind = 'ielts' | 'pte' | 'writing' | 'speaking' | 'assistant' | 'account';

function detectToolKind(item: AiCornerItem): ToolKind {
  const hay = `${item.href} ${item.title} ${item.icon}`.toLowerCase();
  if (hay.includes('ielts')) return 'ielts';
  if (hay.includes('pte')) return 'pte';
  if (hay.includes('writing') || hay.includes('pen')) return 'writing';
  if (hay.includes('speaking') || hay.includes('mic')) return 'speaking';
  if (hay.includes('account') || hay.includes('progress')) return 'account';
  return 'assistant';
}

const TOOL_META: Record<
  ToolKind,
  {
    badge: string;
    cta: string;
    chips: [string, string, string];
  }
> = {
  ielts: {
    badge: 'Free Guest Access · Timed',
    cta: 'Start IELTS Mock Test',
    chips: ['British Council Format', 'Unique AI-Generated Sets', 'Instant Band Estimate'],
  },
  pte: {
    badge: 'Free Guest Access · 10–90 Scale',
    cta: 'Start PTE Mock Test',
    chips: ['Academic Modules', 'Automated Scoring', 'Answer Review'],
  },
  writing: {
    badge: 'IELTS & PTE Tasks',
    cta: 'Open Writing Studio',
    chips: ['Task 1 & Task 2', 'Grammar & Lexical Notes', 'Fresh Prompts'],
  },
  speaking: {
    badge: 'Voice Recording · AI Review',
    cta: 'Start Speaking Practice',
    chips: ['Cue Card Prompts', 'Live Transcript', 'Fluency & Clarity Notes'],
  },
  assistant: {
    badge: '24/7 Study Guidance',
    cta: 'Open Study Assistant',
    chips: ['Grounded in PENTA Data', 'Destinations & Courses', 'Human Consultant Handoff'],
  },
  account: {
    badge: '100% Optional',
    cta: 'Open Student Account',
    chips: ['Save Mock Scores', 'Review Past Feedback', 'Always Free'],
  },
};

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  headphones: Headphones,
  'file-check': FileCheck2,
  filecheck2: FileCheck2,
  mic: Mic,
  'pen-tool': PenTool,
  pentool: PenTool,
  bot: Bot,
  sparkles: Sparkles,
  'user-check': UserCheck,
};

function renderToolIcon(iconName: string, kind: ToolKind, className = 'h-5 w-5') {
  const key = iconName.toLowerCase().trim();
  const Fallback =
    kind === 'ielts'
      ? FileCheck2
      : kind === 'pte'
        ? Headphones
        : kind === 'writing'
          ? PenTool
          : kind === 'speaking'
            ? Mic
            : kind === 'account'
              ? Sparkles
              : Bot;
  const Cmp = ICON_MAP[key] || Fallback;
  return <Cmp className={className} aria-hidden="true" />;
}

const WAVE_BARS = [28, 52, 76, 44, 88, 64, 96, 54, 82, 40, 72, 58, 36, 48];
const QUICK_QUESTIONS = [
  'UK vs Germany for Master’s?',
  'IELTS or PTE — which fits me?',
  'Scholarships for Pakistani students',
];

function StudioArtifact({
  kind,
  isNavy,
  onAskQuestion,
}: {
  kind: ToolKind;
  isNavy: boolean;
  onAskQuestion: (question: string) => void;
}) {
  const [quickPrompt, setQuickPrompt] = useState('');

  const frameClass = isNavy
    ? 'border-white/15 bg-navy-900/70 text-white'
    : 'border-navy-100 bg-offwhite/85 text-navy-900';
  const subTextClass = isNavy ? 'text-navy-200' : 'text-muted-foreground';
  const dividerClass = isNavy ? 'border-white/10' : 'border-navy-100';
  const pillClass = isNavy
    ? 'border-white/15 bg-white/5 text-navy-100'
    : 'border-navy-100 bg-white text-navy-700';

  if (kind === 'ielts') {
    return (
      <div className={`rounded-2xl border p-5 sm:p-6 ${frameClass}`}>
        <div className={`flex items-center justify-between border-b pb-3.5 ${dividerClass}`}>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-600">
              Academic Simulation
            </p>
            <p className="mt-0.5 text-sm font-semibold">IELTS Mock Examination</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/50 bg-gold-500/10 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-gold-600">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
            40:00
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {[
            { label: 'Listening', meta: '4 Sections · 40 Qs' },
            { label: 'Reading', meta: '3 Passages · 40 Qs' },
            { label: 'Writing', meta: 'Task 1 & Task 2' },
            { label: 'Speaking', meta: 'Parts 1, 2 & 3' },
          ].map((mod) => (
            <div key={mod.label} className={`rounded-xl border px-3 py-2.5 ${pillClass}`}>
              <p className="text-xs font-semibold">{mod.label}</p>
              <p className={`mt-0.5 text-[11px] ${subTextClass}`}>{mod.meta}</p>
            </div>
          ))}
        </div>

        <div className={`mt-4 flex items-center justify-between border-t pt-3.5 ${dividerClass}`}>
          <div>
            <p className={`text-[11px] ${subTextClass}`}>Sample Practice Estimate</p>
            <p className="text-xs font-medium">Instant Answer Review &amp; Coaching</p>
          </div>
          <div className="flex items-baseline gap-1 rounded-xl bg-navy-700 px-3 py-1.5 text-white">
            <span className="text-[10px] uppercase tracking-wider text-gold-300">Band</span>
            <span className="font-heading text-lg font-semibold tabular-nums text-gold-400">
              7.5
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'pte') {
    const scores = [
      { label: 'Reading & Grammar', value: 78 },
      { label: 'Listening Comprehension', value: 74 },
      { label: 'Academic Writing', value: 76 },
      { label: 'Spoken Clarity', value: 80 },
    ];
    return (
      <div className={`rounded-2xl border p-5 sm:p-6 ${frameClass}`}>
        <div className={`flex items-center justify-between border-b pb-3.5 ${dividerClass}`}>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-600">
              10–90 Scoring Scale
            </p>
            <p className="mt-0.5 text-sm font-semibold">PTE Academic Practice</p>
          </div>
          <span className="rounded-xl bg-navy-700 px-3 py-1 text-xs font-semibold tabular-nums text-gold-400">
            77 / 90 est.
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {scores.map((row) => (
            <div key={row.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">{row.label}</span>
                <span className={`tabular-nums font-semibold ${subTextClass}`}>{row.value}</span>
              </div>
              <div
                className={`h-1.5 w-full overflow-hidden rounded-full ${
                  isNavy ? 'bg-white/10' : 'bg-navy-100'
                }`}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-navy-700 via-navy-600 to-gold-500 transition-all duration-700"
                  style={{ width: `${row.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <p className={`mt-4 border-t pt-3 text-[11px] ${dividerClass} ${subTextClass}`}>
          No signup needed · Automated section breakdown after every attempt
        </p>
      </div>
    );
  }

  if (kind === 'writing') {
    return (
      <div className={`rounded-2xl border p-5 sm:p-6 ${frameClass}`}>
        <div className={`flex items-center justify-between border-b pb-3.5 ${dividerClass}`}>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-600">
              Editorial Review
            </p>
            <p className="mt-0.5 text-sm font-semibold">IELTS Task 2 · Essay Feedback</p>
          </div>
          <span className="rounded-full bg-gold-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-gold-700 dark:text-gold-300">
            274 words
          </span>
        </div>

        <div className={`mt-4 rounded-xl border p-3.5 text-xs leading-relaxed ${pillClass}`}>
          <p className={subTextClass}>
            “International study broadens academic perspective and strengthens{' '}
            <span className="border-b-2 border-gold-500/80 pb-0.5 font-medium text-navy-800 dark:text-white">
              cross-cultural adaptability
            </span>{' '}
            in a global workforce...”
          </p>
        </div>

        <div className="mt-3.5 grid grid-cols-3 gap-2">
          {[
            { label: 'Coherence', note: 'Clear flow' },
            { label: 'Vocabulary', note: 'Academic' },
            { label: 'Grammar', note: '2 tips' },
          ].map((c) => (
            <div key={c.label} className={`rounded-lg border px-2.5 py-2 text-center ${pillClass}`}>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gold-600">
                {c.label}
              </p>
              <p className="mt-0.5 text-xs font-semibold">{c.note}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'speaking') {
    return (
      <div className={`rounded-2xl border p-5 sm:p-6 ${frameClass}`}>
        <div className={`flex items-center justify-between border-b pb-3.5 ${dividerClass}`}>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-600">
              Voice Practice
            </p>
            <p className="mt-0.5 text-sm font-semibold">Part 2 · Cue Card Session</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-gold-600">
            <span className="h-2 w-2 animate-pulse rounded-full bg-gold-500" />
            Mic Ready
          </span>
        </div>

        <p className={`mt-4 text-xs leading-relaxed ${subTextClass}`}>
          “Describe a subject you would like to study abroad and explain how it connects to your
          future goals.”
        </p>

        {/* Quiet Breathing Acoustic Waveform */}
        <div
          className={`mt-4 flex h-16 items-center justify-center gap-1.5 rounded-xl border px-4 ${pillClass}`}
          aria-hidden="true"
        >
          {WAVE_BARS.map((height, idx) => (
            <span
              key={idx}
              className="penta-wave-bar w-1 rounded-full bg-gradient-to-t from-navy-700 to-gold-500"
              style={{
                height: `${Math.round(height * 0.44)}px`,
                animationDelay: `${idx * 110}ms`,
              }}
            />
          ))}
        </div>

        <div className={`mt-4 flex items-center justify-between text-[11px] ${subTextClass}`}>
          <span>Fluency · Pace · Vocabulary</span>
          <span className="font-semibold text-navy-700 dark:text-gold-400">2 min response</span>
        </div>
      </div>
    );
  }

  if (kind === 'account') {
    return (
      <div className={`rounded-2xl border p-5 sm:p-6 ${frameClass}`}>
        <div className={`flex items-center justify-between border-b pb-3.5 ${dividerClass}`}>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-600">
              Personal History
            </p>
            <p className="mt-0.5 text-sm font-semibold">Saved Practice Timeline</p>
          </div>
          <span className="rounded-full bg-gold-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-gold-700">
            Optional
          </span>
        </div>

        <div className="mt-4 space-y-2.5">
          {[
            { label: 'IELTS Academic Reading Set', score: 'Band 7.0 est.', tag: 'Saved' },
            { label: 'Writing Task 2 Feedback', score: 'Band 7.5 est.', tag: 'Reviewed' },
            { label: 'Speaking Cue Card Practice', score: 'Clear Pace', tag: 'Logged' },
          ].map((entry) => (
            <div
              key={entry.label}
              className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${pillClass}`}
            >
              <div>
                <p className="text-xs font-semibold">{entry.label}</p>
                <p className={`text-[11px] ${subTextClass}`}>{entry.tag}</p>
              </div>
              <span className="text-xs font-semibold text-gold-600">{entry.score}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Default: AI Study Abroad Assistant with genuine interactive Quick-Ask
  return (
    <div className={`rounded-2xl border p-5 sm:p-6 ${frameClass}`}>
      <div className={`flex items-center justify-between border-b pb-3.5 ${dividerClass}`}>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-600">
            Interactive Preview
          </p>
          <p className="mt-0.5 text-sm font-semibold">Ask PENTA Study Assistant</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Online
        </span>
      </div>

      {/* Tap any quick starter to jump straight into the live AI Assistant */}
      <div className="mt-4 space-y-2">
        <p className={`text-[11px] font-medium ${subTextClass}`}>Try asking right now:</p>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onAskQuestion(q)}
              className={`penta-select-option inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-left text-[11px] font-medium transition hover:border-gold-400 hover:text-gold-700 ${pillClass}`}
            >
              <span>{q}</span>
              <ArrowUpRight className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = quickPrompt.trim();
          if (trimmed) onAskQuestion(trimmed);
        }}
        className="mt-4 flex items-center gap-2"
      >
        <input
          type="text"
          value={quickPrompt}
          onChange={(e) => setQuickPrompt(e.target.value)}
          placeholder="Ask about destinations, IELTS, scholarships..."
          aria-label="Ask the PENTA AI Study Abroad Assistant"
          className={`min-w-0 flex-1 rounded-full border px-4 py-2 text-xs outline-none transition focus:border-gold-500 ${
            isNavy
              ? 'border-white/15 bg-navy-800 text-white placeholder:text-navy-300'
              : 'border-navy-200 bg-white text-navy-900 placeholder:text-muted-foreground'
          }`}
        />
        <button
          type="submit"
          aria-label="Ask assistant"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-700 text-gold-400 transition hover:bg-navy-800"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}

export function AiCornerShowcase({
  items,
  tone = 'light',
  showFullCornerLink = true,
  showDisclaimerNote = true,
}: AiCornerShowcaseProps) {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const [spotlight, setSpotlight] = useState({ x: 75, y: 30 });
  const stageRef = useRef<HTMLDivElement>(null);

  const safeIndex = items.length > 0 ? Math.min(activeIndex, items.length - 1) : 0;

  useEffect(() => {
    if (activeIndex >= items.length && items.length > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, items.length]);

  if (!items || items.length === 0) {
    return null;
  }

  const activeItem = items[safeIndex];
  const activeKind = detectToolKind(activeItem);
  const meta = TOOL_META[activeKind];
  const isNavy = tone === 'navy';

  function handleAskQuestion(question: string) {
    router.push(`/student-corner/assistant?q=${encodeURIComponent(question)}`);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setSpotlight({ x, y });
  }

  return (
    <div className="space-y-6">
      {/* 1. Quiet Architectural Studio Stage */}
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        className={`relative overflow-hidden rounded-3xl border transition-colors ${
          isNavy
            ? 'border-white/15 bg-navy-800/80 text-white shadow-[0_24px_60px_-24px_rgba(0,0,0,0.55)]'
            : 'border-navy-100 bg-white text-charcoal shadow-[0_24px_60px_-30px_rgba(18,52,90,0.22)]'
        }`}
      >
        {/* Crisp thin gold top accent line */}
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-navy-700 via-gold-500 to-navy-700 opacity-85"
        />

        {/* Whisper-subtle dot-matrix architectural grid + gentle cursor sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: isNavy
              ? `radial-gradient(circle at ${spotlight.x}% ${spotlight.y}%, rgba(217,164,65,0.10), transparent 46%), radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)`
              : `radial-gradient(circle at ${spotlight.x}% ${spotlight.y}%, rgba(217,164,65,0.11), transparent 46%), radial-gradient(rgba(18,52,90,0.06) 1px, transparent 1px)`,
            backgroundSize: '100% 100%, 22px 22px',
          }}
        />

        <div className="relative grid items-center gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10">
          {/* Left: Selected Tool Narrative & Primary Launch CTA */}
          <div key={`copy-${safeIndex}`} className="penta-service-reveal lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-700 text-gold-400 shadow-sm">
                {renderToolIcon(activeItem.icon || 'bot', activeKind, 'h-5 w-5')}
              </span>
              <span
                className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${
                  isNavy ? 'text-gold-400' : 'text-gold-700'
                }`}
              >
                {String(safeIndex + 1).padStart(2, '0')} &middot;{' '}
                {activeItem.badge || meta.badge}
              </span>
            </div>

            <h3
              className={`mt-4 font-heading text-2xl font-semibold tracking-tight sm:text-3xl ${
                isNavy ? 'text-white' : 'text-navy-800'
              }`}
            >
              {activeItem.title}
            </h3>

            <p
              className={`mt-3 max-w-xl text-sm leading-relaxed sm:text-base ${
                isNavy ? 'text-navy-100' : 'text-muted-foreground'
              }`}
            >
              {activeItem.description}
            </p>

            {/* Restrained 3-chip highlights */}
            <div className="mt-5 flex flex-wrap gap-2">
              {meta.chips.map((chip) => (
                <span
                  key={chip}
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    isNavy
                      ? 'border-white/15 bg-white/5 text-navy-100'
                      : 'border-navy-100 bg-offwhite text-navy-700'
                  }`}
                >
                  {chip}
                </span>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <RectangleButtons
                variant="launch-button"
                mode="dark"
                hue={0}
                saturation={1}
                brightness={1}
                size="md"
                href={activeItem.href || '/student-corner'}
              >
                {meta.cta}
              </RectangleButtons>

              {showFullCornerLink && (
                <Link
                  href="/student-corner"
                  className={`penta-pc-pop-link inline-flex items-center gap-1.5 text-sm font-semibold transition ${
                    isNavy
                      ? 'text-gold-400 hover:text-gold-300'
                      : 'text-navy-700 hover:text-gold-600'
                  }`}
                >
                  Open Full AI Student Corner
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>

          {/* Right: Live Minimal Tool Artifact Preview */}
          <div key={`artifact-${safeIndex}`} className="penta-service-reveal lg:col-span-6">
            <StudioArtifact
              kind={activeKind}
              isNavy={isNavy}
              onAskQuestion={handleAskQuestion}
            />
          </div>
        </div>
      </div>

      {/* 2. Horizontal Scrollable Studio Selector Strip */}
      <HorizontalScrollStrip ariaLabel="AI Student Corner Tools" tone={tone}>
        {items.map((item, idx) => {
          const isActive = idx === safeIndex;
          const kind = detectToolKind(item);
          return (
            <div
              key={`${item.title}-${idx}`}
              role="button"
              tabIndex={0}
              aria-pressed={isActive}
              onClick={() => setActiveIndex(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveIndex(idx);
                }
              }}
              className={`group relative flex w-[275px] shrink-0 snap-start cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300 hover:-translate-y-1 sm:w-[305px] lg:w-[325px] ${
                isActive
                  ? isNavy
                    ? 'border-gold-400/90 bg-navy-800 text-white shadow-[0_18px_38px_-18px_rgba(0,0,0,0.6)]'
                    : 'border-gold-400 bg-white text-charcoal shadow-[0_18px_38px_-20px_rgba(18,52,90,0.28)]'
                  : isNavy
                    ? 'border-white/12 bg-navy-800/45 text-navy-100 hover:border-gold-400/50 hover:bg-navy-800/75'
                    : 'border-navy-100 bg-white/90 text-charcoal shadow-sm hover:border-gold-300 hover:bg-white hover:shadow-md'
              }`}
            >
              {/* Active top gold hairline */}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-[2px] transition-opacity duration-300 ${
                  isActive ? 'bg-gold-500 opacity-100' : 'bg-gold-400 opacity-0 group-hover:opacity-60'
                }`}
              />

              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="penta-icon-badge inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-700 text-gold-400">
                    {renderToolIcon(item.icon || 'bot', kind, 'h-5 w-5')}
                  </span>
                  <span
                    className={`font-mono text-[11px] font-semibold tracking-wider ${
                      isActive
                        ? 'text-gold-600'
                        : isNavy
                          ? 'text-navy-300'
                          : 'text-navy-400'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                <h4
                  className={`mt-4 text-base font-semibold transition-colors ${
                    isNavy
                      ? 'text-white group-hover:text-gold-400'
                      : 'text-navy-800 group-hover:text-gold-600'
                  }`}
                >
                  {item.title}
                </h4>

                <p
                  className={`mt-1.5 line-clamp-2 text-xs leading-relaxed ${
                    isNavy ? 'text-navy-200' : 'text-muted-foreground'
                  }`}
                >
                  {item.description}
                </p>
              </div>

              <div
                className={`mt-4 flex items-center justify-between border-t pt-3 ${
                  isNavy ? 'border-white/10' : 'border-navy-50'
                }`}
              >
                <span
                  className={`text-[11px] font-medium ${
                    isActive
                      ? 'text-gold-600'
                      : isNavy
                        ? 'text-navy-300'
                        : 'text-muted-foreground'
                  }`}
                >
                  {isActive ? 'Previewing above' : 'Click to preview'}
                </span>
                <Link
                  href={item.href || '/student-corner'}
                  onClick={(e) => e.stopPropagation()}
                  className={`inline-flex items-center gap-1 text-xs font-semibold transition ${
                    isNavy
                      ? 'text-gold-400 hover:text-gold-300'
                      : 'text-navy-700 hover:text-gold-600'
                  }`}
                >
                  Launch
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          );
        })}
      </HorizontalScrollStrip>

      {/* 3. Quiet Single-Line Trust & Disclaimer Strip */}
      {showDisclaimerNote && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 px-1 text-xs ${
            isNavy ? 'text-navy-200' : 'text-muted-foreground'
          }`}
        >
          <span>
            100% Free Guest Access &middot; No account required &middot; Scores are unofficial
            practice estimates only.
          </span>
          <Link
            href="/ai-disclaimer"
            className={`font-semibold underline underline-offset-4 transition ${
              isNavy ? 'text-gold-400 hover:text-gold-300' : 'text-navy-700 hover:text-gold-600'
            }`}
          >
            AI Practice Disclaimer
          </Link>
        </div>
      )}
    </div>
  );
}
