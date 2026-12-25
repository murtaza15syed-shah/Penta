'use client';

import { useState } from 'react';
import {
  PenTool,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  Clock,
  Loader2,
  ArrowRight,
  FileText,
} from 'lucide-react';
import type { WritingFeedback } from '@/lib/ai';
import type { GeneratedWritingTask, WritingFormatType } from '@/lib/assessment-generators';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { TransparentSelect } from '@/components/ui/transparent-select';

const SEEN_WRITING_KEY = 'penta_writing_seen_topics_v1';

const INITIAL_PROMPTS: GeneratedWritingTask[] = [
  {
    id: 'ielts-task1-init',
    exam: 'IELTS',
    format: 'ielts_task1',
    taskType: 'IELTS Academic Writing Task 1 — Data Table Report (150+ words • 20 mins)',
    title: 'International Student Enrolment by Destination (2018–2024)',
    prompt:
      'The table below shows the number of postgraduate students from a South Asian country enrolling in four international study destinations between 2018 and 2024 (in thousands). Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.',
    sourceMaterial: `POSTGRADUATE ENROLMENTS (THOUSANDS OF STUDENTS)
Destination      | 2018 | 2020 | 2022 | 2024
United Kingdom   | 12.4 | 16.8 | 29.5 | 34.2
Australia        | 15.1 | 11.2 | 17.6 | 24.8
Canada           |  9.8 | 10.5 | 21.3 | 19.4
Germany          |  4.2 |  5.6 |  9.1 | 14.7`,
    targetWords: 150,
    recommendedMinutes: 20,
    topicId: 'w-t1-student-enrolment',
    generatedBy: 'built_in_engine',
  },
  {
    id: 'ielts-task2-init',
    exam: 'IELTS',
    format: 'ielts_task2',
    taskType: 'IELTS Academic Writing Task 2 — Opinion Essay (250+ words • 40 mins)',
    title: 'Studying Abroad vs Local Higher Education',
    prompt:
      'More students are choosing to pursue university degrees abroad rather than in their home countries. Do the advantages of studying internationally outweigh the disadvantages? Give reasons for your answer and include relevant examples.',
    targetWords: 250,
    recommendedMinutes: 40,
    topicId: 'w-t2-study-abroad-init',
    generatedBy: 'built_in_engine',
  },
  {
    id: 'pte-essay-init',
    exam: 'PTE',
    format: 'pte_essay',
    taskType: 'PTE Academic Write Essay (200–300 words • 20 mins)',
    title: 'Practical Internships in University Degrees',
    prompt:
      'Should all undergraduate university programmes include a mandatory paid or unpaid work placement before graduation? Support your argument with clear reasons and examples.',
    targetWords: 200,
    recommendedMinutes: 20,
    topicId: 'w-pte-internship-init',
    generatedBy: 'built_in_engine',
  },
  {
    id: 'pte-swt-init',
    exam: 'PTE',
    format: 'pte_swt',
    taskType: 'PTE Summarize Written Text (One sentence, 35–75 words • 10 mins)',
    title: 'Green Infrastructure in Growing Cities',
    prompt:
      'Read the academic passage below and summarise it in ONE single, grammatically complete sentence of 35–75 words capturing the key points.',
    sourceMaterial:
      'As metropolitan populations expand, dark concrete streets and heat-retaining roofs trap solar radiation and trigger dangerous summer heatwaves. Municipal planners are increasingly investing in green infrastructure—including urban tree corridors, permeable pavements and vegetated rooftops—which cool surrounding neighbourhoods through evapotranspiration while absorbing up to sixty percent of seasonal storm runoff. Although installation requires higher initial municipal budgets, long-term economic evaluations demonstrate that green infrastructure extends building roof lifespans, lowers peak air-conditioning electricity demand and improves residents’ mental well-being.',
    targetWords: 50,
    recommendedMinutes: 10,
    topicId: 'w-swt-green-infra-init',
    generatedBy: 'built_in_engine',
  },
];

const FORMAT_OPTIONS: Array<{ value: WritingFormatType; label: string; sub: string }> = [
  { value: 'ielts_task1', label: 'IELTS Task 1', sub: 'Data / Process • 150w' },
  { value: 'ielts_task2', label: 'IELTS Task 2', sub: 'Academic Essay • 250w' },
  { value: 'pte_essay', label: 'PTE Write Essay', sub: 'Argument Essay • 200w' },
  { value: 'pte_swt', label: 'PTE Summarize Text', sub: 'New Passage • 1 Sent.' },
];

function readSeenWriting(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SEEN_WRITING_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function appendSeenWriting(topic: string): void {
  if (typeof window === 'undefined' || !topic.trim()) return;
  try {
    const set = new Set(readSeenWriting());
    set.add(topic.trim());
    window.localStorage.setItem(SEEN_WRITING_KEY, JSON.stringify(Array.from(set).slice(-60)));
  } catch {
    // ignore
  }
}

export function WritingPracticeClient({ aiConfigured: _aiConfigured }: { aiConfigured?: boolean }) {
  const [prompts, setPrompts] = useState<GeneratedWritingTask[]>(INITIAL_PROMPTS);
  const [selectedPromptId, setSelectedPromptId] = useState(INITIAL_PROMPTS[0].id);
  const [genFormat, setGenFormat] = useState<WritingFormatType>('ielts_task2');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [customMode, setCustomMode] = useState(false);
  const [customExam, setCustomExam] = useState<'IELTS' | 'PTE'>('IELTS');
  const [customPrompt, setCustomPrompt] = useState('');
  const [responseText, setResponseText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState<WritingFeedback | null>(null);

  const activePrompt = prompts.find((p) => p.id === selectedPromptId) || prompts[0];
  const wordCount = responseText.trim() ? responseText.trim().split(/\s+/).length : 0;

  async function handleGenerateNewTask(overrideFormat?: WritingFormatType) {
    if (generating) return;
    const formatToUse = overrideFormat || genFormat;
    setGenerating(true);
    setGenError('');
    setError('');
    try {
      const seen_topics = Array.from(
        new Set([...readSeenWriting(), ...prompts.map((p) => p.topicId)])
      );
      const res = await fetch('/api/student-corner/writing/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format: formatToUse, seen_topics }),
      });
      const data = (await res.json()) as { task?: GeneratedWritingTask; error?: string };
      if (!res.ok || !data.task) {
        setGenError(data.error || 'Could not generate a new writing prompt right now.');
        return;
      }
      appendSeenWriting(data.task.topicId);
      setPrompts((prev) => [data.task!, ...prev].slice(0, 8));
      setSelectedPromptId(data.task.id);
      setCustomMode(false);
      setResponseText('');
      setFeedback(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setGenError('Network error while generating a new writing task.');
    } finally {
      setGenerating(false);
    }
  }

  async function handleEvaluate(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const fullPromptForEval = customMode
        ? customPrompt
        : activePrompt.sourceMaterial
          ? `${activePrompt.prompt}\n\n${activePrompt.sourceMaterial}`
          : activePrompt.prompt;

      const res = await fetch('/api/student-corner/writing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exam_type: customMode ? customExam : activePrompt.exam,
          task_type: customMode ? `${customExam} Custom Writing Task` : activePrompt.taskType,
          prompt_title: customMode ? 'Custom Writing Prompt' : activePrompt.title,
          prompt_text: fullPromptForEval,
          response_text: responseText,
        }),
      });
      const data = (await res.json()) as {
        feedback?: WritingFeedback;
        error?: string;
      };
      if (!res.ok || !data.feedback) {
        setError(data.error || 'Could not evaluate your writing right now.');
        return;
      }
      if (!customMode) appendSeenWriting(activePrompt.topicId);
      setFeedback(data.feedback);
    } catch {
      setError('Network error while evaluating your response.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Unlimited Unique AI Writing Task Generator */}
      <div className="rounded-2xl border border-gold-300 bg-gradient-to-br from-navy-800 via-navy-700 to-navy-800 p-6 text-white shadow-lg sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/20 px-3 py-1 text-xs font-semibold text-gold-300 ring-1 ring-gold-400/40">
              <Sparkles className="h-3.5 w-3.5" /> Unlimited Unique Writing Assessments
            </span>
            <h2 className="mt-2.5 text-xl font-semibold text-white sm:text-2xl">
              Generate a Brand-New IELTS or PTE Writing Task
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-navy-100 sm:text-sm">
              Generate fresh British Council IELTS Task 1 data/process reports, Task 2 academic
              essays, PTE essays, or PTE Summarize Written Text source paragraphs — never repeating
              tasks you have already practiced.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {FORMAT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setGenFormat(opt.value)}
              className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                genFormat === opt.value
                  ? 'border-gold-400 bg-white/15 ring-2 ring-gold-400/40'
                  : 'border-white/15 bg-white/5 hover:bg-white/10'
              }`}
            >
              <p className="text-xs font-bold text-white">{opt.label}</p>
              <p className="mt-0.5 text-[11px] text-gold-300">{opt.sub}</p>
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-navy-200">
            Free guest access • New data tables, paragraphs &amp; essay prompts generated on demand
          </p>
          <RectangleButtons
            variant="launch-button"
            mode="dark"
            hue={0}
            saturation={1}
            brightness={1}
            size="sm"
            type="button"
            onClick={() => handleGenerateNewTask()}
            disabled={generating}
            leadingIcon={
              generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )
            }
            showIcon={!generating}
          >
            {generating ? 'Generating Fresh Writing Test…' : 'Generate New Unique Writing Test'}
          </RectangleButtons>
        </div>

        {genError && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-400/50 bg-red-950/60 px-4 py-2.5 text-xs text-red-100">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{genError}</span>
          </div>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Prompt & Editor */}
        <form onSubmit={handleEvaluate} className="space-y-5 lg:col-span-7">
          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-navy-700">1. Active Writing Assessment</h2>
              <button
                type="button"
                onClick={() => setCustomMode((v) => !v)}
                className="text-xs font-semibold text-navy-700 underline hover:text-gold-600"
              >
                {customMode ? 'Back to Generated Prompts' : 'Paste My Own Prompt'}
              </button>
            </div>

            {customMode ? (
              <div className="mt-4 space-y-3">
                <TransparentSelect
                  value={customExam}
                  onChange={(e) => setCustomExam(e.target.value as 'IELTS' | 'PTE')}
                  className="h-9 rounded-lg px-3 text-sm"
                >
                  <option value="IELTS">IELTS Writing</option>
                  <option value="PTE">PTE Writing</option>
                </TransparentSelect>
                <textarea
                  rows={3}
                  required
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="Paste the essay or task prompt you want to practice…"
                  className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
                />
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="grid gap-2 sm:grid-cols-2">
                  {prompts.slice(0, 4).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSelectedPromptId(p.id);
                        setFeedback(null);
                      }}
                      className={`rounded-xl border p-3 text-left transition ${
                        selectedPromptId === p.id
                          ? 'border-navy-700 bg-navy-50 ring-1 ring-navy-700/20'
                          : 'border-navy-100 bg-offwhite hover:border-navy-300'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-full bg-gold-100 px-2 py-0.5 text-[10px] font-bold text-gold-900">
                          {p.exam}
                        </span>
                        <span className="text-[10px] font-medium text-muted-foreground">
                          {p.recommendedMinutes}m • {p.targetWords}+ words
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs font-semibold text-navy-800">
                        {p.title}
                      </p>
                    </button>
                  ))}
                </div>

                <div className="rounded-xl border border-navy-100 bg-offwhite p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-gold-700">
                    {activePrompt.taskType}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-navy-800">
                    {activePrompt.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-charcoal">
                    {activePrompt.prompt}
                  </p>

                  {activePrompt.sourceMaterial && (
                    <div className="mt-3.5 rounded-xl border border-navy-200 bg-white p-4">
                      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-navy-700">
                        <FileText className="h-3.5 w-3.5 text-gold-600" />
                        {activePrompt.format === 'ielts_task1'
                          ? 'Task 1 Data / Process Material'
                          : 'Source Academic Passage'}
                      </p>
                      <pre
                        className={`whitespace-pre-wrap text-xs leading-relaxed text-charcoal ${
                          activePrompt.format === 'ielts_task1' ? 'font-mono' : 'font-sans text-sm'
                        }`}
                      >
                        {activePrompt.sourceMaterial}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="writing-response" className="text-lg font-semibold text-navy-700">
                2. Write Your Response
              </label>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-700">
                <Clock className="h-3.5 w-3.5 text-gold-600" />
                {wordCount} words
                {!customMode && ` / target ${activePrompt.targetWords}+`}
              </span>
            </div>

            <textarea
              id="writing-response"
              rows={11}
              required
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              placeholder="Write your full Task 1 report, Task 2 essay, or summary sentence here…"
              className="mt-3 w-full rounded-xl border border-input bg-offwhite p-4 text-sm leading-relaxed focus:border-navy-600 focus:bg-white focus:outline-none"
            />

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                Writing scores are unofficial practice estimates only.
              </p>
              <RectangleButtons
                variant="launch-button"
                mode="dark"
                tone="navy"
                size="md"
                type="submit"
                disabled={submitting || responseText.trim().length < 30}
                leadingIcon={<Sparkles className="h-4 w-4 text-gold-400" />}
              >
                {submitting ? 'Evaluating Writing…' : 'Evaluate Writing'}
              </RectangleButtons>
            </div>
          </div>
        </form>

        {/* Right: AI Feedback */}
        <div className="lg:col-span-5">
          {feedback ? (
            <div className="space-y-5 rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
              <div className="rounded-xl bg-navy-700 p-5 text-white">
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
                  Writing Practice Estimate
                </p>
                <p className="mt-1 text-2xl font-bold text-white">{feedback.estimated_score}</p>
                <p className="mt-2 text-xs text-navy-100">{feedback.summary}</p>
                <p className="mt-3 rounded-lg bg-navy-800/80 px-3 py-2 text-[11px] text-gold-200">
                  {feedback.disclaimer}
                </p>
                <RectangleButtons
                  variant="launch-button"
                  mode="dark"
                  hue={0}
                  saturation={1}
                  brightness={1}
                  size="sm"
                  fullWidth
                  type="button"
                  onClick={() => handleGenerateNewTask(activePrompt.format)}
                  disabled={generating}
                  className="mt-4"
                  leadingIcon={
                    generating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )
                  }
                  showIcon={!generating}
                >
                  {generating ? 'Generating Next Task…' : 'Generate Next Different Writing Test'}
                </RectangleButtons>
              </div>

              {feedback.criteria?.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-sm font-semibold text-navy-700">Criteria Breakdown</h3>
                  {feedback.criteria.map((c, idx) => (
                    <div key={idx} className="rounded-xl bg-offwhite p-3.5">
                      <div className="flex justify-between text-xs font-semibold text-navy-800">
                        <span>{c.name}</span>
                        <span className="text-gold-700">{c.score}</span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{c.comment}</p>
                    </div>
                  ))}
                </div>
              )}

              {feedback.strengths?.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> Strengths
                  </h3>
                  <ul className="mt-2 space-y-1 text-xs text-charcoal">
                    {feedback.strengths.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {feedback.grammar_suggestions?.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-navy-700">Grammar Suggestions</h3>
                  <div className="mt-2 space-y-2">
                    {feedback.grammar_suggestions.map((g, i) => (
                      <div key={i} className="rounded-lg border border-navy-100 p-2.5 text-xs">
                        <p className="font-semibold text-red-700">&ldquo;{g.issue}&rdquo;</p>
                        <p className="mt-1 text-emerald-800">→ {g.suggestion}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {feedback.vocabulary_suggestions?.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-navy-700">Vocabulary Upgrades</h3>
                  <div className="mt-2 space-y-2">
                    {feedback.vocabulary_suggestions.map((v, i) => (
                      <div key={i} className="rounded-lg bg-offwhite p-2.5 text-xs">
                        <span className="font-semibold text-navy-700">{v.original}</span> →{' '}
                        <span className="font-semibold text-gold-700">{v.upgraded}</span>
                        <p className="mt-0.5 text-muted-foreground">{v.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {feedback.improvements?.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold text-navy-700">
                    <BookOpen className="h-4 w-4 text-gold-600" /> Key Areas to Improve
                  </h3>
                  <ul className="mt-2 space-y-1 text-xs text-charcoal">
                    {feedback.improvements.map((imp, i) => (
                      <li key={i}>• {imp}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-10 text-center">
              <PenTool className="mx-auto h-10 w-10 text-navy-300" />
              <h3 className="mt-4 text-lg font-semibold text-navy-700">
                Detailed Feedback Appears Here
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Generate a fresh Task 1, Task 2 or PTE prompt above, write your response, and click
                Evaluate Writing for an estimated practice score, grammar tips and vocabulary
                upgrades.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
