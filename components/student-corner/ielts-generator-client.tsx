'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Sparkles,
  BookOpen,
  Headphones,
  Loader2,
  ArrowRight,
  Clock,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

export const SEEN_TOPICS_KEY = 'penta_ielts_seen_topics_v1';
export const GENERATED_HISTORY_KEY = 'penta_ielts_generated_tests_v1';

export interface StoredGeneratedTest {
  slug: string;
  title: string;
  category: string;
  duration_minutes: number;
  question_count: number;
  created_at: string;
}

export function readSeenTopics(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SEEN_TOPICS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function appendSeenTopics(topics: string[]): void {
  if (typeof window === 'undefined' || topics.length === 0) return;
  try {
    const existing = new Set(readSeenTopics());
    for (const t of topics) {
      if (t && t.trim()) existing.add(t.trim());
    }
    window.localStorage.setItem(SEEN_TOPICS_KEY, JSON.stringify(Array.from(existing).slice(-60)));
  } catch {
    // ignore storage quota errors
  }
}

export function saveGeneratedHistory(item: StoredGeneratedTest): StoredGeneratedTest[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GENERATED_HISTORY_KEY);
    const prev: StoredGeneratedTest[] = raw ? JSON.parse(raw) : [];
    const next = [item, ...prev.filter((x) => x.slug !== item.slug)].slice(0, 10);
    window.localStorage.setItem(GENERATED_HISTORY_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

const THEMES = [
  { value: 'random', label: 'Balanced Academic Mix (Recommended)' },
  { value: 'science', label: 'Science, Biology & Environment' },
  { value: 'society', label: 'Society, Cities & Economics' },
  { value: 'history', label: 'History, Architecture & Culture' },
  { value: 'education', label: 'Education, Language & Psychology' },
];

export function IeltsGeneratorClient() {
  const router = useRouter();
  const [selectedModule, setSelectedModule] = useState<'Academic Reading' | 'Listening'>(
    'Academic Reading'
  );
  const [theme, setTheme] = useState('random');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState<StoredGeneratedTest[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(GENERATED_HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setHistory(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  async function handleGenerate() {
    if (generating) return;
    setGenerating(true);
    setError('');
    try {
      const seen_topics = readSeenTopics();
      const res = await fetch('/api/student-corner/mock-tests/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module: selectedModule,
          theme,
          seen_topics,
        }),
      });
      const data = (await res.json()) as {
        slug?: string;
        title?: string;
        category?: string;
        duration_minutes?: number;
        question_count?: number;
        topic_ids?: string[];
        error?: string;
      };

      if (!res.ok || !data.slug) {
        setError(data.error || 'Could not generate a new mock test right now. Please try again.');
        return;
      }

      if (Array.isArray(data.topic_ids)) {
        appendSeenTopics(data.topic_ids);
      }

      const updated = saveGeneratedHistory({
        slug: data.slug,
        title: data.title || `IELTS ${selectedModule} — Unique Test`,
        category: data.category || selectedModule,
        duration_minutes: data.duration_minutes || (selectedModule === 'Listening' ? 32 : 60),
        question_count: data.question_count || 40,
        created_at: new Date().toISOString(),
      });
      setHistory(updated);

      router.push(`/student-corner/ielts/${data.slug}`);
    } catch {
      setError('Network error while generating your unique mock test. Please try again.');
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gold-300 bg-gradient-to-br from-navy-800 via-navy-700 to-navy-800 p-6 text-white shadow-lg sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/20 px-3 py-1 text-xs font-semibold text-gold-300 ring-1 ring-gold-400/40">
            <Sparkles className="h-3.5 w-3.5" /> Unlimited Unique AI Mock Tests
          </span>
          <h2 className="mt-3 text-2xl font-semibold text-white sm:text-3xl">
            Generate a Brand-New British Council IELTS Mock Test
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-navy-100">
            Create as many different full-length 40-question IELTS Academic Reading or Listening
            tests as you want. Every test automatically avoids passages and scripts you have already
            attempted while strictly following the official British Council IELTS format.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => setSelectedModule('Academic Reading')}
          className={`flex items-start gap-3.5 rounded-xl border p-4 text-left transition ${
            selectedModule === 'Academic Reading'
              ? 'border-gold-400 bg-white/15 ring-2 ring-gold-400/40'
              : 'border-white/15 bg-white/5 hover:bg-white/10'
          }`}
        >
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gold-500 text-navy-950">
            <BookOpen className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-white">IELTS Academic Reading</p>
            <p className="mt-0.5 text-xs text-gold-300">60 Minutes • 3 Passages • 40 Questions</p>
            <p className="mt-1 text-xs text-navy-100">
              TFNG, Matching Paragraphs A–F, MCQ, YES/NO/NG &amp; One-Word Note/Summary Completion
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSelectedModule('Listening')}
          className={`flex items-start gap-3.5 rounded-xl border p-4 text-left transition ${
            selectedModule === 'Listening'
              ? 'border-gold-400 bg-white/15 ring-2 ring-gold-400/40'
              : 'border-white/15 bg-white/5 hover:bg-white/10'
          }`}
        >
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gold-500 text-navy-950">
            <Headphones className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-white">IELTS Listening</p>
            <p className="mt-0.5 text-xs text-gold-300">32 Minutes • 4 Parts • 40 Questions</p>
            <p className="mt-1 text-xs text-navy-100">
              Everyday Dialogue, Public Monologue, Academic Tutorial &amp; University Lecture Audio
            </p>
          </div>
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div className="w-full sm:w-auto sm:min-w-[280px]">
          <label
            htmlFor="ielts-topic-theme"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-200"
          >
            Optional Academic Focus
          </label>
          <select
            id="ielts-topic-theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            disabled={generating}
            className="h-11 w-full rounded-xl border border-white/20 bg-navy-900/80 px-3.5 text-sm text-white focus:border-gold-400 focus:outline-none"
          >
            {THEMES.map((t) => (
              <option key={t.value} value={t.value} className="bg-navy-900 text-white">
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <RectangleButtons
          variant="launch-button"
          mode="dark"
          hue={0}
          saturation={1}
          brightness={1}
          size="md"
          type="button"
          onClick={handleGenerate}
          disabled={generating}
          className="w-full sm:w-auto"
          surfaceClassName="w-full sm:w-auto"
          leadingIcon={
            generating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )
          }
          showIcon={!generating}
        >
          {generating ? 'Generating 40 Fresh Questions…' : `Generate New Unique ${selectedModule} Test`}
        </RectangleButtons>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-400/50 bg-red-950/60 px-4 py-3 text-xs text-red-100">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {history.length > 0 && (
        <div className="mt-6 border-t border-white/15 pt-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">
              Your Generated Unique Tests ({history.length})
            </p>
            <button
              type="button"
              onClick={() => {
                window.localStorage.removeItem(GENERATED_HISTORY_KEY);
                window.localStorage.removeItem(SEEN_TOPICS_KEY);
                setHistory([]);
              }}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-navy-200 hover:text-gold-300"
            >
              <RefreshCw className="h-3 w-3" /> Reset History
            </button>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {history.slice(0, 6).map((item) => (
              <Link
                key={item.slug}
                href={`/student-corner/ielts/${item.slug}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs transition hover:border-gold-400/60 hover:bg-white/10"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">{item.title}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-navy-200">
                    <span>{item.category}</span>
                    <span>•</span>
                    <Clock className="h-3 w-3" />
                    <span>
                      {item.duration_minutes}m ({item.question_count}Q)
                    </span>
                  </p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-gold-400" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
