'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Save,
  X,
  Image as ImageIcon,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type { Destination, DestinationFaq } from '@/lib/types';
import { MediaPickerModal } from '@/components/admin/media-picker-modal';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { TransparentSelect } from '@/components/ui/transparent-select';

interface FormState {
  id?: string;
  name: string;
  slug: string;
  flag_emoji: string;
  short_description: string;
  intro: string;
  image_url: string;
  sort_order: number;
  is_published: boolean;
  is_sample: boolean;
  why_study_text: string;
  education_system: string;
  admission_reqs_text: string;
  app_process_text: string;
  student_guidance: string;
  faqs: DestinationFaq[];
}

const EMPTY_FORM: FormState = {
  name: '',
  slug: '',
  flag_emoji: '🌍',
  short_description: '',
  intro: '',
  image_url: '',
  sort_order: 10,
  is_published: true,
  is_sample: false,
  why_study_text: '',
  education_system: '',
  admission_reqs_text: '',
  app_process_text: '',
  student_guidance: '',
  faqs: [],
};

const linesToArr = (t: string) =>
  t
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean);

export default function AdminDestinationsPage() {
  const [items, setItems] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [editing, setEditing] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/content/destinations');
      const data = (await res.json()) as { items?: Destination[]; error?: string };
      if (!res.ok) setNotice({ type: 'err', text: data.error || 'Could not load destinations.' });
      else setItems(data.items ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((d) => {
      if (statusFilter === 'published' && !d.is_published) return false;
      if (statusFilter === 'draft' && d.is_published) return false;
      if (q && !`${d.name} ${d.slug} ${d.short_description}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, search, statusFilter]);

  function openEdit(d: Destination) {
    const c = d.content || {};
    setEditing({
      id: d.id,
      name: d.name,
      slug: d.slug,
      flag_emoji: d.flag_emoji || '🌍',
      short_description: d.short_description || '',
      intro: d.intro || '',
      image_url: d.image_url || '',
      sort_order: d.sort_order ?? 0,
      is_published: d.is_published,
      is_sample: d.is_sample,
      why_study_text: Array.isArray(c.why_study) ? (c.why_study as string[]).join('\n') : '',
      education_system: typeof c.education_system === 'string' ? c.education_system : '',
      admission_reqs_text: Array.isArray(c.admission_requirements)
        ? (c.admission_requirements as string[]).join('\n')
        : '',
      app_process_text: Array.isArray(c.application_process)
        ? (c.application_process as string[]).join('\n')
        : '',
      student_guidance: typeof c.student_guidance === 'string' ? c.student_guidance : '',
      faqs: Array.isArray(c.faqs) ? (c.faqs as DestinationFaq[]) : [],
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setNotice(null);
    const payload = {
      name: editing.name,
      slug: editing.slug,
      flag_emoji: editing.flag_emoji,
      short_description: editing.short_description,
      intro: editing.intro,
      image_url: editing.image_url,
      sort_order: Number(editing.sort_order) || 0,
      is_published: editing.is_published,
      is_sample: editing.is_sample,
      content: {
        why_study: linesToArr(editing.why_study_text),
        education_system: editing.education_system,
        admission_requirements: linesToArr(editing.admission_reqs_text),
        application_process: linesToArr(editing.app_process_text),
        student_guidance: editing.student_guidance,
        faqs: editing.faqs.filter((f) => f.q.trim() && f.a.trim()),
      },
    };
    try {
      const url = editing.id
        ? `/api/admin/content/destinations/${editing.id}`
        : '/api/admin/content/destinations';
      const res = await fetch(url, {
        method: editing.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not save destination.' });
        return;
      }
      setEditing(null);
      setNotice({ type: 'ok', text: 'Destination saved successfully.' });
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(d: Destination) {
    await fetch(`/api/admin/content/destinations/${d.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...d, is_published: !d.is_published }),
    });
    await load();
  }

  async function handleDelete(d: Destination) {
    if (!window.confirm(`Permanently delete destination "${d.name}"?`)) return;
    const res = await fetch(`/api/admin/content/destinations/${d.id}`, { method: 'DELETE' });
    if (res.ok) {
      setNotice({ type: 'ok', text: `Deleted "${d.name}".` });
      await load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-navy-700">Study Destinations</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage country pages, education system guides, requirements, FAQs and hero photos.
          </p>
        </div>
        <RectangleButtons
          variant="launch-button"
          mode="dark"
          tone="navy"
          size="md"
          type="button"
          onClick={() => setEditing({ ...EMPTY_FORM, sort_order: items.length + 1 })}
          leadingIcon={<Plus className="h-4 w-4" />}
        >
          Add Destination
        </RectangleButtons>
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
          className="space-y-5 rounded-2xl border border-navy-100 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-navy-100 pb-4">
            <h2 className="text-xl font-semibold text-navy-700">
              {editing.id ? `Edit ${editing.name}` : 'Add New Destination'}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-offwhite"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Country Name *</label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                Web Address Slug (auto if blank)
              </label>
              <input
                type="text"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                placeholder="united-kingdom"
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-700">Flag Emoji</label>
                <input
                  type="text"
                  value={editing.flag_emoji}
                  onChange={(e) => setEditing({ ...editing, flag_emoji: e.target.value })}
                  className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-700">Order</label>
                <input
                  type="number"
                  value={editing.sort_order}
                  onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                  className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">Hero Image</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={editing.image_url}
                onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                placeholder="https://... or choose from Media Library"
                className="h-10 flex-1 rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
              <button
                type="button"
                onClick={() => setMediaOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-navy-200 px-3 text-xs font-semibold text-navy-700 hover:bg-navy-50"
              >
                <ImageIcon className="h-4 w-4 text-gold-600" /> Choose Image
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">Short Card Summary</label>
            <textarea
              rows={2}
              value={editing.short_description}
              onChange={(e) => setEditing({ ...editing, short_description: e.target.value })}
              className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">Country Introduction</label>
            <textarea
              rows={3}
              value={editing.intro}
              onChange={(e) => setEditing({ ...editing, intro: e.target.value })}
              className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                Why Study Here (one bullet per line)
              </label>
              <textarea
                rows={4}
                value={editing.why_study_text}
                onChange={(e) => setEditing({ ...editing, why_study_text: e.target.value })}
                className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                Education System Overview
              </label>
              <textarea
                rows={4}
                value={editing.education_system}
                onChange={(e) => setEditing({ ...editing, education_system: e.target.value })}
                className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                Admission Requirements (one item per line)
              </label>
              <textarea
                rows={4}
                value={editing.admission_reqs_text}
                onChange={(e) => setEditing({ ...editing, admission_reqs_text: e.target.value })}
                className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                Application Process Steps (one step per line)
              </label>
              <textarea
                rows={4}
                value={editing.app_process_text}
                onChange={(e) => setEditing({ ...editing, app_process_text: e.target.value })}
                className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">
              PENTA Student Guidance Note
            </label>
            <textarea
              rows={2}
              value={editing.student_guidance}
              onChange={(e) => setEditing({ ...editing, student_guidance: e.target.value })}
              className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
            />
          </div>

          {/* FAQs */}
          <div className="space-y-3 rounded-xl bg-offwhite p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-navy-700">Country FAQs</span>
              <RectangleButtons
                variant="launch-button"
                mode="dark"
                tone="navy"
                size="xs"
                type="button"
                onClick={() =>
                  setEditing({ ...editing, faqs: [...editing.faqs, { q: '', a: '' }] })
                }
              >
                + Add FAQ
              </RectangleButtons>
            </div>
            {editing.faqs.map((faq, idx) => (
              <div key={idx} className="space-y-2 rounded-lg border border-navy-100 bg-white p-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={faq.q}
                    onChange={(e) => {
                      const next = [...editing.faqs];
                      next[idx] = { ...next[idx], q: e.target.value };
                      setEditing({ ...editing, faqs: next });
                    }}
                    placeholder="Question"
                    className="h-9 flex-1 rounded-lg border border-input bg-offwhite px-2.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        faqs: editing.faqs.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={faq.a}
                  onChange={(e) => {
                    const next = [...editing.faqs];
                    next[idx] = { ...next[idx], a: e.target.value };
                    setEditing({ ...editing, faqs: next });
                  }}
                  placeholder="Answer"
                  className="w-full rounded-lg border border-input bg-offwhite p-2 text-xs"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-navy-100 pt-4">
            <div className="flex flex-wrap gap-5">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-navy-700">
                <input
                  type="checkbox"
                  checked={editing.is_published}
                  onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                  className="h-4 w-4 rounded"
                />
                Show on Website (Published)
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={editing.is_sample}
                  onChange={(e) => setEditing({ ...editing, is_sample: e.target.checked })}
                  className="h-4 w-4 rounded"
                />
                Mark as Sample Content
              </label>
            </div>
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
                {saving ? 'Saving…' : 'Save Changes'}
              </RectangleButtons>
            </div>
          </div>
        </form>
      ) : (
        <>
          <div className="flex flex-wrap gap-3 rounded-2xl border border-navy-100 bg-white p-4 shadow-sm">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search destinations…"
                className="h-9 w-full rounded-lg border border-input bg-offwhite pl-9 pr-3 text-sm"
              />
            </div>
            <TransparentSelect
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'published' | 'draft')}
              className="h-9 rounded-lg px-3 text-sm"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Hidden / Draft</option>
            </TransparentSelect>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Loading destinations…</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((d) => (
                <div
                  key={d.id}
                  className="flex flex-col rounded-2xl border border-navy-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-navy-700">{d.name}</h3>
                      <p className="text-xs text-muted-foreground">/destinations/{d.slug}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        d.is_published
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {d.is_published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="mt-3 flex-1 line-clamp-2 text-xs text-muted-foreground">
                    {d.short_description}
                  </p>
                  <div className="mt-4 flex items-center gap-1.5 border-t border-navy-50 pt-3">
                    <RectangleButtons
                      variant="launch-button"
                      mode="dark"
                      tone="navy"
                      size="xs"
                      type="button"
                      onClick={() => openEdit(d)}
                      leadingIcon={<Edit3 className="h-3.5 w-3.5" />}
                    >
                      Edit
                    </RectangleButtons>
                    <button
                      type="button"
                      onClick={() => togglePublish(d)}
                      className="inline-flex items-center gap-1 rounded-full border border-navy-200 px-3 py-1.5 text-xs font-semibold text-navy-700 hover:bg-navy-50"
                    >
                      {d.is_published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {d.is_published ? 'Hide' : 'Publish'}
                    </button>
                    <Link
                      href={`/destinations/${d.slug}`}
                      target="_blank"
                      className="rounded-full p-1.5 text-navy-600 hover:bg-offwhite"
                      title="Preview on website"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(d)}
                      className="ml-auto rounded-full p-1.5 text-red-600 hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <MediaPickerModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(asset) => editing && setEditing({ ...editing, image_url: asset.url })}
      />
    </div>
  );
}
