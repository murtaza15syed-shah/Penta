'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Play,
  Square,
  Volume2,
  AlertTriangle,
  RotateCcw,
  Award,
  ArrowRight,
  UserCheck,
  BookOpen,
  Flag,
  StickyNote,
  ChevronLeft,
  ChevronRight,
  FileText,
  Sparkles,
  Loader2,
} from 'lucide-react';
import type { MockTest, MockTestQuestion, MockTestQuestionGroup } from '@/lib/types';
import type { GradedQuestionReview, SectionPerformance } from '@/lib/mock-scoring';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { TransparentSelect } from '@/components/ui/transparent-select';
import {
  appendSeenTopics,
  readSeenTopics,
  saveGeneratedHistory,
} from '@/components/student-corner/ielts-generator-client';
import {
  appendPteSeenTopics,
  readPteSeenTopics,
  savePteGeneratedHistory,
} from '@/components/student-corner/pte-generator-client';

interface SubmitResponse {
  score: number;
  maxScore: number;
  percentage: number;
  estimatedBand: string;
  bandDescription: string;
  sectionBreakdown: SectionPerformance[];
  review: GradedQuestionReview[];
  suggestions: string[];
  savedToAccount: boolean;
  disclaimer: string;
  error?: string;
}

type FontScale = 'sm' | 'base' | 'lg';

function renderFormattedPassage(passage: string, fontScale: FontScale) {
  const sizeCls =
    fontScale === 'sm'
      ? 'text-[13px] leading-relaxed'
      : fontScale === 'lg'
        ? 'text-[17px] leading-relaxed'
        : 'text-[15px] leading-relaxed';

  const blocks = passage.split(/\n\n+/);
  return (
    <div className={`space-y-4 text-charcoal ${sizeCls}`}>
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        // Check if block starts with a standalone Cambridge paragraph letter (e.g., "A\nWalk across...")
        const letterMatch = trimmed.match(/^([A-H])\n([\s\S]+)$/);
        if (letterMatch) {
          return (
            <div key={idx} className="flex gap-3">
              <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-navy-700 text-xs font-bold text-gold-400">
                {letterMatch[1]}
              </span>
              <p className="flex-1 whitespace-pre-line">{letterMatch[2]}</p>
            </div>
          );
        }
        // Check if first line is an uppercase passage heading
        if (idx === 0 && trimmed === trimmed.toUpperCase() && trimmed.length < 110) {
          return (
            <h4
              key={idx}
              className="border-b border-navy-100 pb-2 font-heading text-xl font-bold tracking-wide text-navy-800"
            >
              {trimmed}
            </h4>
          );
        }
        return (
          <p key={idx} className="whitespace-pre-line">
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}

export function MockTestRunner({
  test,
  questions,
}: {
  test: MockTest;
  questions: MockTestQuestion[];
}) {
  const router = useRouter();
  const [stage, setStage] = useState<'intro' | 'active' | 'results'>('intro');
  const [generatingNext, setGeneratingNext] = useState(false);
  const [sectionIdx, setSectionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(test.duration_minutes * 60);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [result, setResult] = useState<SubmitResponse | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'incorrect' | 'correct'>('all');

  // British Council CD-IELTS accessibility & study tools
  const [fontScale, setFontScale] = useState<FontScale>('base');
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState('');

  // Listening audio controls
  const [speakingAudio, setSpeakingAudio] = useState(false);
  const [audioRate, setAudioRate] = useState(0.95);
  const [showTranscript, setShowTranscript] = useState(false);

  const isIelts = test.exam_type === 'IELTS';
  const isListening = test.category.toLowerCase().includes('listening');
  const currentSection = test.sections[sectionIdx] || { title: 'Questions' };
  const sourceReference = test.sections.find((s) => s.source_reference)?.source_reference;

  const sectionQuestions = useMemo(
    () => questions.filter((q) => q.section_index === sectionIdx),
    [questions, sectionIdx]
  );

  const answeredCount = useMemo(
    () => questions.filter((q) => (answers[q.id] || '').trim().length > 0).length,
    [questions, answers]
  );

  const flaggedCount = useMemo(
    () => Object.values(flagged).filter(Boolean).length,
    [flagged]
  );

  const groupStartMap = useMemo(() => {
    const map = new Map<number, MockTestQuestionGroup>();
    const groups = currentSection.question_groups || [];
    for (const g of groups) {
      map.set(g.from, g);
    }
    return map;
  }, [currentSection.question_groups]);

  // Countdown timer
  useEffect(() => {
    if (stage !== 'active') return;
    if (secondsLeft <= 0) {
      handleSubmit(true);
      return;
    }
    const timer = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, secondsLeft]);

  // Stop speech synthesis on section change or unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [sectionIdx, stage]);

  function playAudioScript(script: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(script);
    utter.lang = 'en-GB';
    utter.rate = audioRate;
    const voices = window.speechSynthesis.getVoices();
    const britishVoice = voices.find((v) => v.lang.toLowerCase().startsWith('en-gb'));
    if (britishVoice) utter.voice = britishVoice;
    utter.onend = () => setSpeakingAudio(false);
    utter.onerror = () => setSpeakingAudio(false);
    setSpeakingAudio(true);
    window.speechSynthesis.speak(utter);
  }

  function stopAudioScript() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingAudio(false);
  }

  function toggleFlag(qId: string) {
    setFlagged((prev) => ({ ...prev, [qId]: !prev[qId] }));
  }

  function jumpToQuestion(q: MockTestQuestion) {
    setSectionIdx(q.section_index);
    setShowTranscript(false);
    setTimeout(() => {
      const el = document.getElementById(`q-card-${q.question_number}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  }

  async function handleSubmit(force = false) {
    if (submitting) return;
    if (!force && answeredCount < questions.length) {
      setConfirmSubmitOpen(true);
      return;
    }
    setConfirmSubmitOpen(false);
    stopAudioScript();
    setSubmitting(true);
    setSubmitError('');
    const elapsed = Math.max(0, test.duration_minutes * 60 - secondsLeft);
    try {
      const res = await fetch(`/api/student-corner/mock-tests/${test.slug}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers,
          time_spent_seconds: elapsed,
        }),
      });
      const data = (await res.json()) as SubmitResponse;
      if (!res.ok) {
        setSubmitError(data.error || 'Could not grade your test right now.');
        return;
      }
      setResult(data);
      if (isIelts) {
        appendSeenTopics([
          ...test.sections.map((s) => s.title),
          ...(test.slug === 'ielts-academic-reading-practice-1'
            ? ['r1-underground-cisterns', 'r2-mycorrhizal-networks', 'r3-algorithmic-education']
            : []),
          ...(test.slug === 'ielts-listening-comprehension-practice-1'
            ? ['l2-riverside-centre', 'l3-coastal-erosion', 'l4-ancient-amphitheatres']
            : []),
        ]);
      } else {
        appendPteSeenTopics(test.sections.map((s) => s.title));
      }
      setStage('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setSubmitError('Network error while submitting your test. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGenerateNextUniqueTest() {
    if (generatingNext) return;
    setGeneratingNext(true);
    setSubmitError('');
    const targetModule = isIelts
      ? isListening
        ? 'Listening'
        : 'Academic Reading'
      : isListening
        ? 'Listening'
        : 'Reading & Language';
    try {
      const seen_topics = isIelts ? readSeenTopics() : readPteSeenTopics();
      const res = await fetch('/api/student-corner/mock-tests/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exam_type: test.exam_type,
          module: targetModule,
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
        setSubmitError(data.error || 'Could not generate a new test right now.');
        return;
      }
      if (isIelts) {
        if (Array.isArray(data.topic_ids)) appendSeenTopics(data.topic_ids);
        saveGeneratedHistory({
          slug: data.slug,
          title: data.title || `IELTS ${targetModule} — Unique Test`,
          category: data.category || targetModule,
          duration_minutes: data.duration_minutes || (isListening ? 32 : 60),
          question_count: data.question_count || 40,
          created_at: new Date().toISOString(),
        });
        router.push(`/student-corner/ielts/${data.slug}`);
      } else {
        if (Array.isArray(data.topic_ids)) appendPteSeenTopics(data.topic_ids);
        savePteGeneratedHistory({
          slug: data.slug,
          title: data.title || `PTE ${targetModule} — Unique Test`,
          category: data.category || targetModule,
          duration_minutes: data.duration_minutes || (isListening ? 12 : 18),
          question_count: data.question_count || (isListening ? 6 : 10),
        });
        router.push(`/student-corner/pte/${data.slug}`);
      }
    } catch {
      setSubmitError('Network error while generating your next mock test.');
    } finally {
      setGeneratingNext(false);
    }
  }

  function restartTest() {
    setAnswers({});
    setFlagged({});
    setSectionIdx(0);
    setSecondsLeft(test.duration_minutes * 60);
    setResult(null);
    setReviewFilter('all');
    setShowTranscript(false);
    setConfirmSubmitOpen(false);
    setStage('intro');
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  /* ─────────────────────────── INTRO / CANDIDATE BRIEFING ─────────────────────────── */
  if (stage === 'intro') {
    return (
      <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-navy-200 bg-white shadow-md">
        {/* Authentic Exam Candidate Top Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-navy-800 px-6 py-4 text-white sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="rounded bg-gold-500 px-2.5 py-1 text-xs font-extrabold tracking-wider text-navy-950">
              {test.exam_type}
            </span>
            <span className="text-sm font-semibold">
              {isIelts ? 'Computer-Delivered IELTS Academic Format' : 'PTE Academic Practice'}
            </span>
          </div>
          <span className="text-xs font-medium text-navy-200">
            Guest Candidate • No Login Required
          </span>
        </div>

        <div className="space-y-6 p-6 sm:p-9">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-navy-700 px-3 py-1 text-xs font-semibold text-white">
              {test.category}
            </span>
            <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-semibold text-gold-900">
              {test.duration_minutes} Minutes • {questions.length} Questions
            </span>
            <span className="rounded-full bg-offwhite px-3 py-1 text-xs font-semibold text-navy-700">
              {test.sections.length} {isListening ? 'Parts' : 'Passages'}
            </span>
          </div>

          <div>
            <h2 className="text-2xl font-semibold text-navy-800 sm:text-3xl">{test.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{test.description}</p>
            {sourceReference && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-navy-50 px-3 py-1.5 text-xs font-medium text-navy-700">
                <FileText className="h-3.5 w-3.5 text-gold-600" />
                {sourceReference}
              </p>
            )}
          </div>

          {/* Official Structure Breakdown */}
          <div className="rounded-xl border border-navy-100 bg-offwhite p-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-navy-800">
              Instructions to Candidates
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-charcoal">{test.instructions}</p>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {test.sections.map((sec, idx) => {
                const secCount = questions.filter((q) => q.section_index === idx).length;
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-navy-100 bg-white px-4 py-3 text-xs"
                  >
                    <p className="font-semibold text-navy-800">
                      {isListening ? `Part ${idx + 1}` : `Passage ${idx + 1}`}: {sec.title.replace(/^(Reading Passage \d+:|Part \d+:)\s*/i, '')}
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      {secCount} Questions
                      {sec.recommended_minutes ? ` • Recommended ${sec.recommended_minutes} mins` : ''}
                    </p>
                  </div>
                );
              })}
            </div>

            <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground">
              <li>• There is no negative marking — answer every question before submitting.</li>
              <li>• Use the bottom question palette to jump directly between questions 1–{questions.length} and flag items for review.</li>
              <li>• Your countdown timer begins as soon as you click Start Test.</li>
            </ul>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-gold-200 bg-gold-50 p-4 text-xs text-navy-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" />
            <span>
              <strong>Practice Estimate Notice:</strong> This test follows the official British Council
              {isIelts ? ' Computer-Delivered IELTS Academic format and 40-question band scale' : ' format'}.
              Scores are unofficial PENTA practice estimates for study preparation only and are not
              affiliated with or issued by British Council, IDP, or Cambridge University Press &amp; Assessment.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <Link
              href={`/student-corner/${test.exam_type.toLowerCase()}`}
              className="text-sm font-semibold text-navy-700 hover:text-gold-600"
            >
              ← Back to {test.exam_type} Mock Tests
            </Link>
            <RectangleButtons
              variant="launch-button"
              mode="dark"
              tone="navy"
              size="md"
              type="button"
              onClick={() => setStage('active')}
              trailingIcon={<ArrowRight className="h-4 w-4" />}
              surfaceClassName="px-8"
            >
              Start Test
            </RectangleButtons>
          </div>
        </div>
      </div>
    );
  }

  /* ─────────────────────────── RESULTS & BAND REPORT ─────────────────────────── */
  if (stage === 'results' && result) {
    const filteredReview = result.review.filter((item) => {
      if (reviewFilter === 'incorrect') return !item.is_correct;
      if (reviewFilter === 'correct') return item.is_correct;
      return true;
    });

    return (
      <div className="space-y-8">
        <div className="rounded-2xl bg-navy-800 p-7 text-white shadow-lg sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
                {isIelts ? 'IELTS Academic Band Conversion Estimate' : 'Practice Result Summary'}
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">
                {result.estimatedBand}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-navy-100">{result.bandDescription}</p>
            </div>
            <div className="rounded-2xl bg-navy-900/80 px-7 py-5 text-center ring-1 ring-white/10">
              <p className="text-xs uppercase tracking-wider text-navy-200">Raw Score</p>
              <p className="mt-1 text-3xl font-bold text-gold-400">
                {result.score} / {result.maxScore}
              </p>
              <p className="text-xs text-navy-100">{Math.round(result.percentage)}% accuracy</p>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-navy-900/60 px-4 py-3 text-xs text-gold-200">
            <Award className="mr-1.5 inline h-4 w-4" />
            {result.disclaimer}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <RectangleButtons
              variant="launch-button"
              mode="dark"
              hue={0}
              saturation={1}
              brightness={1}
              size="sm"
              type="button"
              onClick={handleGenerateNextUniqueTest}
              disabled={generatingNext}
              leadingIcon={
                generatingNext ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )
              }
              showIcon={!generatingNext}
            >
              {generatingNext
                ? `Generating Fresh ${test.exam_type} Test…`
                : `Generate Next Different ${test.exam_type} Test`}
            </RectangleButtons>
            <button
              type="button"
              onClick={restartTest}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retake This Test
            </button>
            <Link
              href={`/student-corner/${test.exam_type.toLowerCase()}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
            >
              Try Another {test.exam_type} Module
            </Link>
            {!result.savedToAccount && (
              <Link
                href="/student-corner/account"
                className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/50 px-5 py-2.5 text-xs font-semibold text-gold-300 hover:bg-white/10"
              >
                <UserCheck className="h-3.5 w-3.5" /> Create Free Account to Save Future Scores
              </Link>
            )}
          </div>
        </div>

        {/* Part-by-Part Performance & Suggestions */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-navy-700">Part-by-Part Performance</h3>
            <div className="mt-4 space-y-4">
              {result.sectionBreakdown.map((sec) => (
                <div key={sec.section_index}>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-charcoal">{sec.title}</span>
                    <span className="shrink-0 font-semibold text-navy-700">
                      {sec.correct}/{sec.total} ({sec.percentage}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-offwhite">
                    <div
                      className="h-full rounded-full bg-gold-500"
                      style={{ width: `${sec.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-navy-700">Examiner-Style Study Tips</h3>
            <ul className="mt-4 space-y-3 text-sm text-charcoal">
              {result.suggestions.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2.5 rounded-xl bg-offwhite p-3.5">
                  <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Filterable Full Answer Review */}
        <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xl font-semibold text-navy-700">
              Detailed Answer Key &amp; Explanations ({filteredReview.length})
            </h3>
            <div className="flex gap-1.5 rounded-full bg-offwhite p-1">
              {(['all', 'incorrect', 'correct'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setReviewFilter(f)}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold capitalize transition ${
                    reviewFilter === f
                      ? 'bg-navy-700 text-white'
                      : 'text-navy-700 hover:bg-white'
                  }`}
                >
                  {f === 'all'
                    ? `All (${result.review.length})`
                    : f === 'incorrect'
                      ? `Incorrect (${result.review.filter((r) => !r.is_correct).length})`
                      : `Correct (${result.review.filter((r) => r.is_correct).length})`}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 space-y-3.5">
            {filteredReview.map((item) => (
              <div
                key={item.question_number}
                className={`rounded-xl border p-4 ${
                  item.is_correct
                    ? 'border-emerald-200 bg-emerald-50/40'
                    : 'border-red-200 bg-red-50/40'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-navy-800">
                    Q{item.question_number}. {item.prompt}
                  </p>
                  {item.is_correct ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                      <XCircle className="h-3.5 w-3.5" /> Incorrect
                    </span>
                  )}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-x-6 gap-y-1 text-xs">
                  <span>
                    <strong className="text-navy-700">Your Answer:</strong>{' '}
                    <span className={item.is_correct ? 'text-emerald-700' : 'text-red-700'}>
                      {item.user_answer || '(Not answered)'}
                    </span>
                  </span>
                  {!item.is_correct && (
                    <span>
                      <strong className="text-navy-700">Official Key:</strong>{' '}
                      <span className="font-semibold text-emerald-700">{item.correct_answer}</span>
                    </span>
                  )}
                </div>
                {item.explanation && (
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    <strong>Explanation:</strong> {item.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ─────────────────────────── ACTIVE BRITISH COUNCIL CD-IELTS EXAM UI ─────────────────────────── */
  const timerUrgent = secondsLeft < 300; // < 5 mins
  const timerWarning = secondsLeft >= 300 && secondsLeft < 600; // < 10 mins

  return (
    <div className="space-y-4">
      {/* Official CD-IELTS Top Exam Control Bar */}
      <div className="sticky top-[74px] z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy-200 bg-navy-800 px-4 py-3 text-white shadow-lg sm:px-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="rounded bg-gold-500 px-2 py-0.5 text-[11px] font-extrabold text-navy-950">
              {test.exam_type}
            </span>
            <h2 className="truncate text-sm font-semibold sm:text-base">{test.title}</h2>
          </div>
          <p className="mt-0.5 text-xs text-navy-200">
            Answered <strong className="text-white">{answeredCount}</strong> / {questions.length}
            {flaggedCount > 0 && (
              <>
                {' '}• Flagged <strong className="text-gold-400">{flaggedCount}</strong>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Font Size Switcher (British Council CD-IELTS standard) */}
          <div
            className="hidden items-center rounded-full bg-navy-900/70 p-0.5 ring-1 ring-white/15 sm:inline-flex"
            aria-label="Text size"
          >
            {([
              { key: 'sm', label: 'A-' },
              { key: 'base', label: 'A' },
              { key: 'lg', label: 'A+' },
            ] as const).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setFontScale(opt.key)}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  fontScale === opt.key ? 'bg-gold-500 text-navy-950' : 'text-navy-200 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Notes Scratchpad Toggle */}
          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              showNotes
                ? 'bg-gold-500 text-navy-950'
                : 'bg-navy-700 text-white ring-1 ring-white/15 hover:bg-navy-600'
            }`}
          >
            <StickyNote className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Notes</span>
          </button>

          {/* Official Countdown Timer */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-bold tabular-nums ${
              timerUrgent
                ? 'animate-pulse bg-red-600 text-white'
                : timerWarning
                  ? 'bg-amber-400 text-navy-950'
                  : 'bg-navy-900 text-gold-400 ring-1 ring-gold-400/30'
            }`}
          >
            <Clock className="h-4 w-4" />
            {formattedTime}
          </span>

          <RectangleButtons
            variant="launch-button"
            mode="dark"
            hue={0}
            saturation={1}
            brightness={1}
            size="xs"
            type="button"
            onClick={() => handleSubmit(false)}
            disabled={submitting}
          >
            {submitting ? 'Grading…' : 'Submit Test'}
          </RectangleButtons>
        </div>
      </div>

      {/* Confirmation Banner if Submitting with Unanswered Questions */}
      {confirmSubmitOpen && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-gold-400 bg-gold-50 p-4 text-sm text-navy-900 shadow-sm">
          <div>
            <p className="font-semibold">
              You have answered {answeredCount} of {questions.length} questions (
              {questions.length - answeredCount} unanswered
              {flaggedCount > 0 ? `, ${flaggedCount} flagged for review` : ''}).
            </p>
            <p className="text-xs text-muted-foreground">
              There is no negative marking in IELTS. You can keep checking or submit now.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmSubmitOpen(false)}
              className="rounded-full border border-navy-200 bg-white px-4 py-2 text-xs font-semibold text-navy-700 hover:bg-offwhite"
            >
              Return to Test
            </button>
            <RectangleButtons
              variant="launch-button"
              mode="dark"
              tone="navy"
              size="sm"
              type="button"
              onClick={() => handleSubmit(true)}
              disabled={submitting}
            >
              Confirm &amp; Submit Now
            </RectangleButtons>
          </div>
        </div>
      )}

      {submitError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {submitError}
        </div>
      )}

      {/* Optional Candidate Scratchpad Notes */}
      {showNotes && (
        <div className="rounded-2xl border border-gold-300 bg-gold-50/70 p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-navy-800">
              Candidate Scratchpad Notes (Private — Not Graded)
            </span>
            <button
              type="button"
              onClick={() => setShowNotes(false)}
              className="text-xs font-semibold text-navy-700 hover:underline"
            >
              Hide
            </button>
          </div>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Jot down keywords, paragraph summaries, or listening distractors here…"
            className="w-full rounded-xl border border-gold-200 bg-white p-3 text-sm text-charcoal focus:border-navy-600 focus:outline-none"
          />
        </div>
      )}

      {/* British Council Split-Screen Workspace (Independently Scrollable Panes on Desktop) */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* LEFT PANE: Reading Passage / Listening Audio Controls */}
        <div className="rounded-2xl border border-navy-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-6 lg:max-h-[calc(100vh-250px)] lg:overflow-y-auto">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-navy-100 pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-700">
                {isListening ? `Listening Part ${sectionIdx + 1}` : `Reading Passage ${sectionIdx + 1}`}
              </p>
              <h3 className="mt-0.5 text-lg font-semibold text-navy-800 sm:text-xl">
                {currentSection.title}
              </h3>
              {currentSection.subtitle && (
                <p className="mt-1 text-xs font-medium text-muted-foreground">
                  {currentSection.subtitle}
                </p>
              )}
            </div>
            {currentSection.recommended_minutes && (
              <span className="shrink-0 rounded-full bg-navy-50 px-3 py-1 text-[11px] font-semibold text-navy-700">
                ~{currentSection.recommended_minutes} mins
              </span>
            )}
          </div>

          {/* Listening Audio Player */}
          {currentSection.audio_script && (
            <div className="mt-4 rounded-xl border border-navy-200 bg-offwhite p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-navy-800">
                  <Volume2 className="h-4 w-4 text-gold-600" />
                  British English Audio ({isListening ? `Part ${sectionIdx + 1}` : 'Recording'})
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <TransparentSelect
                    aria-label="Playback speed"
                    value={audioRate}
                    onChange={(e) => setAudioRate(Number(e.target.value))}
                    className="h-8 rounded-full px-3 text-xs font-semibold text-navy-700"
                  >
                    <option value={0.85}>0.85x</option>
                    <option value={0.95}>1.0x (Standard)</option>
                    <option value={1.1}>1.1x</option>
                  </TransparentSelect>
                  {speakingAudio ? (
                    <button
                      type="button"
                      onClick={stopAudioScript}
                      className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-1.5 text-xs font-semibold text-white"
                    >
                      <Square className="h-3 w-3" /> Stop Audio
                    </button>
                  ) : (
                    <RectangleButtons
                      variant="launch-button"
                      mode="dark"
                      tone="navy"
                      size="xs"
                      type="button"
                      onClick={() => playAudioScript(currentSection.audio_script!)}
                      leadingIcon={<Play className="h-3 w-3" />}
                    >
                      Play Part {sectionIdx + 1} Audio
                    </RectangleButtons>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowTranscript((v) => !v)}
                    className="rounded-full border border-navy-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-700 hover:bg-navy-50"
                  >
                    {showTranscript ? 'Hide Script' : 'Study Script'}
                  </button>
                </div>
              </div>
              {speakingAudio && (
                <p className="mt-2.5 flex items-center gap-2 text-xs font-medium text-emerald-700">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-600" />
                  Playing Part {sectionIdx + 1} audio — answer Questions{' '}
                  {sectionQuestions[0]?.question_number}–
                  {sectionQuestions[sectionQuestions.length - 1]?.question_number} as you listen.
                </p>
              )}
              {showTranscript && (
                <p className="mt-3 max-h-72 overflow-y-auto whitespace-pre-line rounded-lg border border-navy-100 bg-white p-3.5 text-xs leading-relaxed text-charcoal">
                  {currentSection.audio_script}
                </p>
              )}
            </div>
          )}

          {/* Reading Passage Text */}
          {currentSection.passage && (
            <div className="mt-5">
              {renderFormattedPassage(currentSection.passage, fontScale)}
            </div>
          )}
        </div>

        {/* RIGHT PANE: Grouped Questions with Authentic Cambridge Instruction Banners */}
        <div className="space-y-4 lg:col-span-6 lg:max-h-[calc(100vh-250px)] lg:overflow-y-auto lg:pr-1">
          {sectionQuestions.map((q) => {
            const groupBanner = groupStartMap.get(q.question_number);
            const isCompactOptions =
              q.options.length > 0 && q.options.every((opt) => opt.length <= 12);
            const isFlagged = Boolean(flagged[q.id]);

            return (
              <div key={q.id} className="space-y-3">
                {/* Cambridge / British Council Task Instruction Banner */}
                {groupBanner && (
                  <div className="rounded-xl border-l-4 border-gold-500 bg-navy-50/90 px-4 py-3.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-navy-800">
                      {groupBanner.title || `Questions ${groupBanner.from}–${groupBanner.to}`}
                    </p>
                    <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-charcoal">
                      {groupBanner.instruction}
                    </p>
                  </div>
                )}

                <div
                  id={`q-card-${q.question_number}`}
                  className={`rounded-2xl border bg-white p-4 shadow-sm transition sm:p-5 ${
                    isFlagged ? 'border-gold-400 ring-1 ring-gold-300' : 'border-navy-100'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p
                      className={`font-semibold text-navy-800 ${
                        fontScale === 'lg' ? 'text-base' : 'text-sm'
                      }`}
                    >
                      <span className="mr-2 inline-flex h-6 min-w-[24px] items-center justify-center rounded-md bg-navy-700 px-1.5 text-xs font-bold text-gold-400">
                        {q.question_number}
                      </span>
                      {q.prompt}
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleFlag(q.id)}
                      title={isFlagged ? 'Remove review flag' : 'Flag for review'}
                      aria-label={`Flag question ${q.question_number} for review`}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                        isFlagged
                          ? 'bg-gold-100 text-gold-900'
                          : 'text-muted-foreground hover:bg-offwhite hover:text-navy-700'
                      }`}
                    >
                      <Flag className="h-3 w-3" />
                      <span className="hidden sm:inline">{isFlagged ? 'Flagged' : 'Review'}</span>
                    </button>
                  </div>

                  {q.question_type === 'fill_blank' ? (
                    <input
                      type="text"
                      value={answers[q.id] || ''}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      placeholder="Type your exact answer…"
                      className="mt-3 h-10 w-full rounded-lg border border-input bg-offwhite px-3.5 text-sm font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
                    />
                  ) : isCompactOptions ? (
                    /* Compact horizontal buttons for TRUE/FALSE/NG, YES/NO/NG, or A–F Matching */
                    <div className="mt-3 flex flex-wrap gap-2">
                      {q.options.map((opt) => {
                        const selected = answers[q.id] === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                            className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition ${
                              selected
                                ? 'border-navy-700 bg-navy-700 text-gold-400 shadow-sm'
                                : 'border-navy-200 bg-offwhite text-navy-800 hover:border-navy-400 hover:bg-white'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {q.options.map((opt) => {
                        const selected = answers[q.id] === opt;
                        return (
                          <label
                            key={opt}
                            className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-sm transition ${
                              selected
                                ? 'border-navy-700 bg-navy-50 font-medium text-navy-900'
                                : 'border-navy-100 bg-offwhite hover:border-navy-300'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`q-${q.id}`}
                              value={opt}
                              checked={selected}
                              onChange={() =>
                                setAnswers((prev) => ({ ...prev, [q.id]: opt }))
                              }
                              className="mt-1 h-4 w-4 accent-navy-700"
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Official British Council Style Bottom Part & Question Palette Bar */}
      <div className="sticky bottom-2 z-20 rounded-2xl border border-navy-200 bg-white/95 p-3.5 shadow-lg backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-100 pb-2.5">
          <div className="flex flex-wrap gap-1.5">
            {test.sections.map((sec, idx) => {
              const secQs = questions.filter((q) => q.section_index === idx);
              const secAnswered = secQs.filter((q) => (answers[q.id] || '').trim()).length;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSectionIdx(idx);
                    setShowTranscript(false);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    sectionIdx === idx
                      ? 'bg-navy-700 text-gold-400 shadow-sm'
                      : 'bg-offwhite text-navy-700 hover:bg-navy-50'
                  }`}
                >
                  {isListening ? `Part ${idx + 1}` : `Passage ${idx + 1}`}{' '}
                  <span className="opacity-80">
                    ({secAnswered}/{secQs.length})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={sectionIdx === 0}
              onClick={() => setSectionIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-full border border-navy-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-700 hover:bg-offwhite disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            {sectionIdx < test.sections.length - 1 ? (
              <RectangleButtons
                variant="launch-button"
                mode="dark"
                tone="navy"
                size="xs"
                type="button"
                onClick={() => setSectionIdx((i) => Math.min(test.sections.length - 1, i + 1))}
                trailingIcon={<ChevronRight className="h-3.5 w-3.5" />}
              >
                Next
              </RectangleButtons>
            ) : (
              <RectangleButtons
                variant="launch-button"
                mode="dark"
                hue={0}
                saturation={1}
                brightness={1}
                size="xs"
                type="button"
                onClick={() => handleSubmit(false)}
                disabled={submitting}
              >
                Finish Test
              </RectangleButtons>
            )}
          </div>
        </div>

        {/* Q1–Q40 Number Palette */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {questions.map((q) => {
            const answered = Boolean((answers[q.id] || '').trim());
            const isFlagged = Boolean(flagged[q.id]);
            const inCurrent = q.section_index === sectionIdx;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => jumpToQuestion(q)}
                title={`Question ${q.question_number}${answered ? ' (Answered)' : ''}${isFlagged ? ' (Flagged)' : ''}`}
                className={`relative h-7 min-w-[28px] rounded-md px-1 text-[11px] font-bold transition ${
                  answered
                    ? 'bg-emerald-600 text-white'
                    : inCurrent
                      ? 'border-2 border-navy-700 bg-navy-50 text-navy-900'
                      : 'border border-navy-100 bg-offwhite text-charcoal hover:border-navy-300'
                } ${isFlagged ? 'ring-2 ring-gold-500 ring-offset-1' : ''}`}
              >
                {q.question_number}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
