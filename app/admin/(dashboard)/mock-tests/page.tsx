'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Edit3,
  Trash2,
  Save,
  X,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  ClipboardList,
} from 'lucide-react';
import type { MockTest, MockTestQuestion, MockTestSection } from '@/lib/types';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { TransparentSelect } from '@/components/ui/transparent-select';

type AdminMockTest = MockTest & { questions: MockTestQuestion[] };

interface QuestionDraft {
  section_index: number;
  question_type: 'mcq' | 'true_false_ng' | 'fill_blank';
  prompt: string;
  options_text: string;
  correct_answer: string;
  explanation: string;
  points: number;
}

interface TestFormState {
  id?: string;
  title: string;
  slug: string;
  exam_type: 'IELTS' | 'PTE';
  category: string;
  description: string;
  instructions: string;
  duration_minutes: number;
  difficulty: string;
  is_published: boolean;
  is_sample: boolean;
  sort_order: number;
  sections: MockTestSection[];
  questions: QuestionDraft[];
}

const EMPTY_TEST: TestFormState = {
  title: '',
  slug: '',
  exam_type: 'IELTS',
  category: 'Academic Reading',
  description: '',
  instructions:
    'TIME ALLOWED: 60 minutes. Answer ALL 40 questions across Reading Passages 1, 2 and 3. Follow word limits strictly. Practice scores are unofficial estimates only.',
  duration_minutes: 60,
  difficulty: 'Cambridge Academic Band 5.0–9.0',
  is_published: true,
  is_sample: false,
  sort_order: 5,
  sections: [
    {
      title: 'Reading Passage 1',
      subtitle: 'Questions 1–13 • Spend about 20 minutes',
      passage: '',
      audio_script: '',
      recommended_minutes: 20,
      source_reference: '',
    },
    {
      title: 'Reading Passage 2',
      subtitle: 'Questions 14–26 • Spend about 20 minutes',
      passage: '',
      audio_script: '',
      recommended_minutes: 20,
      source_reference: '',
    },
    {
      title: 'Reading Passage 3',
      subtitle: 'Questions 27–40 • Spend about 20 minutes',
      passage: '',
      audio_script: '',
      recommended_minutes: 20,
      source_reference: '',
    },
  ],
  questions: [
    {
      section_index: 0,
      question_type: 'true_false_ng',
      prompt: '',
      options_text: 'TRUE\nFALSE\nNOT GIVEN',
      correct_answer: 'TRUE',
      explanation: '',
      points: 1,
    },
  ],
};

const EMPTY_LISTENING_TEST: TestFormState = {
  title: '',
  slug: '',
  exam_type: 'IELTS',
  category: 'Listening',
  description: '',
  instructions:
    'TIME ALLOWED: 32 minutes (30 minutes listening + 2 minutes review). Listen to Parts 1–4 and answer all 40 questions. Follow word limits strictly. Practice scores are unofficial estimates only.',
  duration_minutes: 32,
  difficulty: 'Cambridge Academic Band 5.0–9.0',
  is_published: true,
  is_sample: false,
  sort_order: 5,
  sections: [
    { title: 'Part 1: Everyday Social Dialogue', subtitle: 'Questions 1–10', passage: '', audio_script: '', recommended_minutes: 7, source_reference: '' },
    { title: 'Part 2: Everyday Public Monologue', subtitle: 'Questions 11–20', passage: '', audio_script: '', recommended_minutes: 8, source_reference: '' },
    { title: 'Part 3: Academic Discussion', subtitle: 'Questions 21–30', passage: '', audio_script: '', recommended_minutes: 8, source_reference: '' },
    { title: 'Part 4: Academic University Lecture', subtitle: 'Questions 31–40', passage: '', audio_script: '', recommended_minutes: 8, source_reference: '' },
  ],
  questions: [
    {
      section_index: 0,
      question_type: 'fill_blank',
      prompt: '',
      options_text: '',
      correct_answer: '',
      explanation: '',
      points: 1,
    },
  ],
};

export default function AdminMockTestsPage() {
  const [tests, setTests] = useState<AdminMockTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<TestFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/mock-tests');
      const data = (await res.json()) as { tests?: AdminMockTest[]; error?: string };
      if (!res.ok) setNotice({ type: 'err', text: data.error || 'Could not load mock tests.' });
      else setTests(data.tests ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openEdit(t: AdminMockTest) {
    setEditing({
      id: t.id,
      title: t.title,
      slug: t.slug,
      exam_type: t.exam_type,
      category: t.category,
      description: t.description || '',
      instructions: t.instructions || '',
      duration_minutes: t.duration_minutes || 20,
      difficulty: t.difficulty || 'Intermediate',
      is_published: t.is_published,
      is_sample: t.is_sample,
      sort_order: t.sort_order ?? 0,
      sections:
        t.sections?.length > 0
          ? t.sections.map((s) => ({
              title: s.title || '',
              subtitle: s.subtitle || '',
              passage: s.passage || '',
              audio_script: s.audio_script || '',
              recommended_minutes: s.recommended_minutes,
              source_reference: s.source_reference || '',
              question_groups: s.question_groups,
            }))
          : [{ title: 'Section 1', subtitle: '', passage: '', audio_script: '' }],
      questions: (t.questions ?? []).map((q) => ({
        section_index: q.section_index ?? 0,
        question_type: q.question_type,
        prompt: q.prompt,
        options_text: Array.isArray(q.options) ? q.options.join('\n') : '',
        correct_answer: q.correct_answer || '',
        explanation: q.explanation || '',
        points: q.points || 1,
      })),
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setNotice(null);

    const payload = {
      ...(editing.id ? { id: editing.id } : {}),
      title: editing.title,
      slug: editing.slug,
      exam_type: editing.exam_type,
      category: editing.category,
      description: editing.description,
      instructions: editing.instructions,
      duration_minutes: Number(editing.duration_minutes) || 20,
      difficulty: editing.difficulty,
      is_published: editing.is_published,
      is_sample: editing.is_sample,
      sort_order: Number(editing.sort_order) || 0,
      sections: editing.sections,
      questions: editing.questions.map((q, idx) => ({
        section_index: Math.min(q.section_index, Math.max(0, editing.sections.length - 1)),
        question_number: idx + 1,
        question_type: q.question_type,
        prompt: q.prompt,
        options:
          q.question_type === 'mcq'
            ? q.options_text
                .split('\n')
                .map((x) => x.trim())
                .filter(Boolean)
            : q.question_type === 'true_false_ng'
              ? ['TRUE', 'FALSE', 'NOT GIVEN']
              : [],
        correct_answer: q.correct_answer,
        explanation: q.explanation,
        points: Number(q.points) || 1,
      })),
    };

    try {
      const res = await fetch('/api/admin/mock-tests', {
        method: editing.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not save mock test.' });
        return;
      }
      setEditing(null);
      setNotice({ type: 'ok', text: 'Mock test saved and published!' });
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(t: AdminMockTest) {
    if (!window.confirm(`Permanently delete mock test "${t.title}" and all its questions?`)) return;
    const res = await fetch(`/api/admin/mock-tests?id=${encodeURIComponent(t.id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setNotice({ type: 'ok', text: `Deleted "${t.title}".` });
      await load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-navy-700">IELTS &amp; PTE Mock Tests</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create and edit timed IELTS &amp; PTE practice tests, passages, listening scripts,
            questions and answer explanations without coding.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <RectangleButtons
            variant="launch-button"
            mode="dark"
            tone="navy"
            size="sm"
            type="button"
            onClick={() => setEditing({ ...EMPTY_TEST, sort_order: tests.length + 1 })}
            leadingIcon={<Plus className="h-4 w-4" />}
          >
            New IELTS Reading (3 Passages)
          </RectangleButtons>
          <button
            type="button"
            onClick={() => setEditing({ ...EMPTY_LISTENING_TEST, sort_order: tests.length + 1 })}
            className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 bg-white px-4 py-2.5 text-xs font-semibold text-navy-700 hover:bg-offwhite sm:text-sm"
          >
            <Plus className="h-4 w-4" /> New IELTS Listening (4 Parts)
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            notice.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {notice.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          <span>{notice.text}</span>
        </div>
      )}

      {editing ? (
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-2xl border border-navy-100 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-navy-100 pb-4">
            <h2 className="text-xl font-semibold text-navy-700">
              {editing.id ? `Edit: ${editing.title}` : 'Create New Mock Test'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-1.5 hover:bg-offwhite">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-navy-700">Test Title *</label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="e.g. IELTS Academic Reading — Practice Test 2"
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Exam Type *</label>
              <TransparentSelect
                value={editing.exam_type}
                onChange={(e) =>
                  setEditing({ ...editing, exam_type: e.target.value as 'IELTS' | 'PTE' })
                }
                className="h-10 w-full rounded-lg px-3 text-sm"
              >
                <option value="IELTS">IELTS</option>
                <option value="PTE">PTE</option>
              </TransparentSelect>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Category *</label>
              <input
                type="text"
                required
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                placeholder="Reading, Listening, Grammar"
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Duration (Minutes)</label>
              <input
                type="number"
                min={5}
                max={180}
                value={editing.duration_minutes}
                onChange={(e) =>
                  setEditing({ ...editing, duration_minutes: Number(e.target.value) })
                }
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Difficulty</label>
              <TransparentSelect
                value={editing.difficulty}
                onChange={(e) => setEditing({ ...editing, difficulty: e.target.value })}
                className="h-10 w-full rounded-lg px-3 text-sm"
              >
                <option value="Cambridge Academic Band 5.0–9.0">Cambridge Academic Band 5.0–9.0</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Upper-Intermediate">Upper-Intermediate</option>
                <option value="Advanced">Advanced</option>
              </TransparentSelect>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Short Description</label>
              <textarea
                rows={2}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                Instructions Shown Before Start
              </label>
              <textarea
                rows={2}
                value={editing.instructions}
                onChange={(e) => setEditing({ ...editing, instructions: e.target.value })}
                className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
              />
            </div>
          </div>

          {/* Sections / Passages */}
          <div className="space-y-3 rounded-xl bg-offwhite p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-navy-700">
                Test Sections / Reading Passages / Listening Scripts
              </h3>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    sections: [
                      ...editing.sections,
                      {
                        title: `Section ${editing.sections.length + 1}`,
                        subtitle: '',
                        passage: '',
                        audio_script: '',
                      },
                    ],
                  })
                }
                className="rounded-full bg-navy-700 px-3 py-1 text-xs font-semibold text-white"
              >
                + Add Section
              </button>
            </div>
            {editing.sections.map((sec, idx) => (
              <div key={idx} className="space-y-2 rounded-xl border border-navy-100 bg-white p-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={sec.title}
                    onChange={(e) => {
                      const next = [...editing.sections];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setEditing({ ...editing, sections: next });
                    }}
                    placeholder="Section Title"
                    className="h-9 flex-1 rounded-lg border border-input bg-offwhite px-3 text-sm font-semibold"
                  />
                  <input
                    type="text"
                    value={sec.subtitle || ''}
                    onChange={(e) => {
                      const next = [...editing.sections];
                      next[idx] = { ...next[idx], subtitle: e.target.value };
                      setEditing({ ...editing, sections: next });
                    }}
                    placeholder="Subtitle (e.g. Questions 1–13)"
                    className="h-9 w-48 rounded-lg border border-input bg-offwhite px-3 text-xs"
                  />
                  <input
                    type="text"
                    value={sec.source_reference || ''}
                    onChange={(e) => {
                      const next = [...editing.sections];
                      next[idx] = { ...next[idx], source_reference: e.target.value };
                      setEditing({ ...editing, sections: next });
                    }}
                    placeholder="Source / Book Reference (e.g. Cambridge IELTS 18 — Test 1)"
                    className="h-9 w-56 rounded-lg border border-input bg-offwhite px-3 text-xs"
                  />
                  {editing.sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          sections: editing.sections.filter((_, i) => i !== idx),
                        })
                      }
                      className="rounded p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <textarea
                  rows={4}
                  value={sec.passage || ''}
                  onChange={(e) => {
                    const next = [...editing.sections];
                    next[idx] = { ...next[idx], passage: e.target.value };
                    setEditing({ ...editing, sections: next });
                  }}
                  placeholder="Reading passage text or listening prompt instructions…"
                  className="w-full rounded-lg border border-input bg-offwhite p-2.5 text-xs"
                />
                <textarea
                  rows={2}
                  value={sec.audio_script || ''}
                  onChange={(e) => {
                    const next = [...editing.sections];
                    next[idx] = { ...next[idx], audio_script: e.target.value };
                    setEditing({ ...editing, sections: next });
                  }}
                  placeholder="Optional Listening Audio Script (if provided, enables the browser Play Audio player)"
                  className="w-full rounded-lg border border-input bg-offwhite p-2.5 text-xs"
                />
              </div>
            ))}
          </div>

          {/* Questions */}
          <div className="space-y-3 rounded-xl bg-offwhite p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-navy-700">
                Questions &amp; Answer Key ({editing.questions.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    questions: [
                      ...editing.questions,
                      {
                        section_index: 0,
                        question_type: 'mcq',
                        prompt: '',
                        options_text: 'Option A\nOption B\nOption C\nOption D',
                        correct_answer: '',
                        explanation: '',
                        points: 1,
                      },
                    ],
                  })
                }
                className="rounded-full bg-navy-700 px-3 py-1 text-xs font-semibold text-white"
              >
                + Add Question
              </button>
            </div>
            {editing.questions.map((q, idx) => (
              <div key={idx} className="space-y-2.5 rounded-xl border border-navy-100 bg-white p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gold-100 text-xs font-bold text-gold-800">
                    {idx + 1}
                  </span>
                  <TransparentSelect
                    value={q.section_index}
                    onChange={(e) => {
                      const next = [...editing.questions];
                      next[idx] = { ...next[idx], section_index: Number(e.target.value) };
                      setEditing({ ...editing, questions: next });
                    }}
                    className="h-8 rounded-lg px-2.5 text-xs"
                  >
                    {editing.sections.map((s, sIdx) => (
                      <option key={sIdx} value={sIdx}>
                        Part {sIdx + 1}: {s.title || 'Section'}
                      </option>
                    ))}
                  </TransparentSelect>
                  <TransparentSelect
                    value={q.question_type}
                    onChange={(e) => {
                      const next = [...editing.questions];
                      next[idx] = {
                        ...next[idx],
                        question_type: e.target.value as 'mcq' | 'true_false_ng' | 'fill_blank',
                      };
                      setEditing({ ...editing, questions: next });
                    }}
                    className="h-8 rounded-lg px-2.5 text-xs"
                  >
                    <option value="mcq">Multiple Choice</option>
                    <option value="true_false_ng">True / False / Not Given</option>
                    <option value="fill_blank">Fill in the Blank</option>
                  </TransparentSelect>
                  {editing.questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          questions: editing.questions.filter((_, i) => i !== idx),
                        })
                      }
                      className="ml-auto rounded p-1 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  required
                  value={q.prompt}
                  onChange={(e) => {
                    const next = [...editing.questions];
                    next[idx] = { ...next[idx], prompt: e.target.value };
                    setEditing({ ...editing, questions: next });
                  }}
                  placeholder="Question prompt"
                  className="h-9 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                />

                {q.question_type === 'mcq' && (
                  <textarea
                    rows={3}
                    value={q.options_text}
                    onChange={(e) => {
                      const next = [...editing.questions];
                      next[idx] = { ...next[idx], options_text: e.target.value };
                      setEditing({ ...editing, questions: next });
                    }}
                    placeholder="Answer choices (one option per line)"
                    className="w-full rounded-lg border border-input bg-offwhite p-2 text-xs"
                  />
                )}

                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={q.correct_answer}
                    onChange={(e) => {
                      const next = [...editing.questions];
                      next[idx] = { ...next[idx], correct_answer: e.target.value };
                      setEditing({ ...editing, questions: next });
                    }}
                    placeholder={
                      q.question_type === 'true_false_ng'
                        ? 'TRUE, FALSE, or NOT GIVEN'
                        : 'Exact correct answer'
                    }
                    className="h-9 rounded-lg border border-emerald-200 bg-emerald-50/40 px-3 text-xs font-semibold"
                  />
                  <input
                    type="text"
                    value={q.explanation}
                    onChange={(e) => {
                      const next = [...editing.questions];
                      next[idx] = { ...next[idx], explanation: e.target.value };
                      setEditing({ ...editing, questions: next });
                    }}
                    placeholder="Explanation shown to student after submission"
                    className="h-9 rounded-lg border border-input bg-offwhite px-3 text-xs"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-navy-100 pt-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-navy-700">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                className="h-4 w-4 rounded"
              />
              Show in Student Corner (Published)
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border border-navy-200 px-5 py-2 text-xs font-semibold text-navy-700"
              >
                Cancel
              </button>
              <RectangleButtons
                variant="launch-button"
                mode="dark"
                tone="navy"
                size="sm"
                type="submit"
                disabled={saving}
                leadingIcon={<Save className="h-3.5 w-3.5" />}
              >
                {saving ? 'Saving…' : 'Save Mock Test'}
              </RectangleButtons>
            </div>
          </div>
        </form>
      ) : loading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">Loading mock tests…</p>
      ) : tests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-12 text-center">
          <ClipboardList className="mx-auto h-10 w-10 text-navy-300" />
          <p className="mt-3 text-sm font-semibold text-navy-700">No mock tests in database yet</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {tests.map((t) => (
            <div
              key={t.id}
              className="flex flex-col rounded-2xl border border-navy-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="rounded-full bg-navy-700 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    {t.exam_type} • {t.category}
                  </span>
                  <h3 className="mt-2 font-semibold text-navy-700">{t.title}</h3>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    t.is_published
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.is_published ? 'Live' : 'Hidden'}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {t.duration_minutes} mins • {t.sections?.length ?? 0} sections •{' '}
                {t.questions?.length ?? 0} questions
              </p>
              <div className="mt-4 flex items-center gap-2 border-t border-navy-50 pt-3">
                <RectangleButtons
                  variant="launch-button"
                  mode="dark"
                  tone="navy"
                  size="xs"
                  type="button"
                  onClick={() => openEdit(t)}
                  leadingIcon={<Edit3 className="h-3.5 w-3.5" />}
                >
                  Edit Test &amp; Questions
                </RectangleButtons>
                <Link
                  href={`/student-corner/${t.exam_type.toLowerCase()}/${t.slug}`}
                  target="_blank"
                  className="rounded-full p-1.5 text-navy-600 hover:bg-offwhite"
                  title="Preview test"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(t)}
                  className="ml-auto rounded-full p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
