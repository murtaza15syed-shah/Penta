'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { TransparentSelect } from '@/components/ui/transparent-select';
import type { Course } from '@/lib/types';
import { MediaPickerModal } from '@/components/admin/media-picker-modal';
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

const ICONS = [
  'laptop',
  'briefcase',
  'cog',
  'heart-pulse',
  'brain-circuit',
  'server',
  'users',
  'library',
  'book-open',
  'award',
  'compass',
];

interface FormState {
  id?: string;
  name: string;
  slug: string;
  field: string;
  study_level: string;
  duration: string;
  destinations_text: string;
  description: string;
  image_url: string;
  overview: string;
  entry_requirements: string;
  career_paths_text: string;
  icon: string;
  sort_order: number;
  is_published: boolean;
  is_sample: boolean;
}

const EMPTY_FORM: FormState = {
  name: '',
  slug: '',
  field: '',
  study_level: 'Undergraduate & Postgraduate',
  duration: '',
  destinations_text: '',
  description: '',
  image_url: '',
  overview: '',
  entry_requirements: '',
  career_paths_text: '',
  icon: 'book-open',
  sort_order: 10,
  is_published: true,
  is_sample: false,
};

export default function AdminCoursesPage() {
  const [items, setItems] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/content/courses');
      const data = (await res.json()) as { items?: Course[] };
      setItems(data.items ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(
      (c) => !q || `${c.name} ${c.field} ${c.description}`.toLowerCase().includes(q)
    );
  }, [items, search]);

  function openEdit(c: Course) {
    const extra = (c.content ?? {}) as Record<string, unknown>;
    setEditing({
      id: c.id,
      name: c.name,
      slug: c.slug,
      field: c.field || '',
      study_level: c.study_level || 'All Levels',
      duration: c.duration || '',
      destinations_text: (c.destinations ?? []).join(', '),
      description: c.description || '',
      image_url: typeof extra.image_url === 'string' ? extra.image_url : '',
      overview: typeof extra.overview === 'string' ? extra.overview : '',
      entry_requirements:
        typeof extra.entry_requirements === 'string' ? extra.entry_requirements : '',
      career_paths_text: Array.isArray(extra.career_paths)
        ? (extra.career_paths as string[]).join(', ')
        : '',
      icon: c.icon || 'book-open',
      sort_order: c.sort_order ?? 0,
      is_published: c.is_published,
      is_sample: c.is_sample,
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
      field: editing.field,
      study_level: editing.study_level,
      duration: editing.duration,
      destinations: editing.destinations_text
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      description: editing.description,
      content: {
        image_url: editing.image_url,
        overview: editing.overview,
        entry_requirements: editing.entry_requirements,
        career_paths: editing.career_paths_text
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean),
      },
      icon: editing.icon,
      sort_order: Number(editing.sort_order) || 0,
      is_published: editing.is_published,
      is_sample: editing.is_sample,
    };
    try {
      const url = editing.id
        ? `/api/admin/content/courses/${editing.id}`
        : '/api/admin/content/courses';
      const res = await fetch(url, {
        method: editing.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not save course.' });
        return;
      }
      setEditing(null);
      setNotice({ type: 'ok', text: 'Course saved.' });
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(c: Course) {
    await fetch(`/api/admin/content/courses/${c.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...c, is_published: !c.is_published }),
    });
    await load();
  }

  async function handleDelete(c: Course) {
    if (!window.confirm(`Permanently delete course "${c.name}"?`)) return;
    await fetch(`/api/admin/content/courses/${c.id}`, { method: 'DELETE' });
    setNotice({ type: 'ok', text: `Deleted "${c.name}".` });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-navy-700">Courses &amp; Programs</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage study fields, undergraduate and postgraduate courses shown on your website.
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
          Add Course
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
          className="space-y-4 rounded-2xl border border-navy-100 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-navy-100 pb-4">
            <h2 className="text-xl font-semibold text-navy-700">
              {editing.id ? `Edit ${editing.name}` : 'Add New Course'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-1.5 hover:bg-offwhite">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Course Name *</label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Subject Area</label>
              <input
                type="text"
                value={editing.field}
                onChange={(e) => setEditing({ ...editing, field: e.target.value })}
                placeholder="Computing, Business, Engineering"
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Study Level</label>
              <TransparentSelect
                value={editing.study_level}
                onChange={(e) => setEditing({ ...editing, study_level: e.target.value })}
                className="h-10 w-full rounded-lg px-3 text-sm"
              >
                <option value="Undergraduate & Postgraduate">Undergraduate &amp; Postgraduate</option>
                <option value="Undergraduate">Undergraduate</option>
                <option value="Postgraduate">Postgraduate</option>
                <option value="Diploma / Foundation">Diploma / Foundation</option>
                <option value="All Levels">All Levels</option>
              </TransparentSelect>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Typical Duration</label>
              <input
                type="text"
                value={editing.duration}
                onChange={(e) => setEditing({ ...editing, duration: e.target.value })}
                placeholder="e.g. 3–4 years (UG) / 1–2 years (PG)"
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Icon</label>
              <TransparentSelect
                value={editing.icon}
                onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
                className="h-10 w-full rounded-lg px-3 text-sm"
              >
                {ICONS.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </TransparentSelect>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Display Order</label>
              <input
                type="number"
                value={editing.sort_order}
                onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">
              Course Cover Image (Optional — leave blank for curated subject photo)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={editing.image_url}
                onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                placeholder="https://… or choose from Media Library"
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
            <label className="mb-1 block text-xs font-semibold text-navy-700">
              Popular Destinations (comma separated)
            </label>
            <input
              type="text"
              value={editing.destinations_text}
              onChange={(e) => setEditing({ ...editing, destinations_text: e.target.value })}
              placeholder="United Kingdom, Canada, Australia, Germany"
              className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
            />
          </div>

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
            <label className="mb-1 block text-xs font-semibold text-navy-700">Detailed Overview</label>
            <textarea
              rows={3}
              value={editing.overview}
              onChange={(e) => setEditing({ ...editing, overview: e.target.value })}
              className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                General Entry Guidance
              </label>
              <textarea
                rows={2}
                value={editing.entry_requirements}
                onChange={(e) => setEditing({ ...editing, entry_requirements: e.target.value })}
                className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                Career Directions (comma separated)
              </label>
              <textarea
                rows={2}
                value={editing.career_paths_text}
                onChange={(e) => setEditing({ ...editing, career_paths_text: e.target.value })}
                placeholder="Software Engineer, Data Analyst, Product Manager"
                className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-navy-100 pt-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-navy-700">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                className="h-4 w-4 rounded"
              />
              Show on Website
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
                {saving ? 'Saving…' : 'Save Course'}
              </RectangleButtons>
            </div>
          </div>
        </form>
      ) : (
        <>
          <div className="rounded-2xl border border-navy-100 bg-white p-4 shadow-sm">
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses…"
                className="h-9 w-full rounded-lg border border-input bg-offwhite pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Loading courses…</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col rounded-2xl border border-navy-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-navy-700">{c.name}</h3>
                      <p className="text-xs text-gold-700">
                        {c.field} • {c.study_level || 'All Levels'}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        c.is_published
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {c.is_published ? 'Live' : 'Draft'}
                    </span>
                  </div>
                  <p className="mt-2.5 flex-1 line-clamp-2 text-xs text-muted-foreground">
                    {c.description}
                  </p>
                  <div className="mt-4 flex items-center gap-1.5 border-t border-navy-50 pt-3">
                    <RectangleButtons
                      variant="launch-button"
                      mode="dark"
                      tone="navy"
                      size="xs"
                      type="button"
                      onClick={() => openEdit(c)}
                      leadingIcon={<Edit3 className="h-3.5 w-3.5" />}
                    >
                      Edit
                    </RectangleButtons>
                    <button
                      type="button"
                      onClick={() => togglePublish(c)}
                      className="inline-flex items-center gap-1 rounded-full border border-navy-200 px-3 py-1.5 text-xs font-semibold text-navy-700"
                    >
                      {c.is_published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {c.is_published ? 'Hide' : 'Publish'}
                    </button>
                    <Link
                      href={`/courses/${c.slug}`}
                      target="_blank"
                      className="rounded-full p-1.5 text-navy-600 hover:bg-offwhite"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(c)}
                      className="ml-auto rounded-full p-1.5 text-red-600 hover:bg-red-50"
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
        onSelect={(asset) => {
          if (editing) setEditing({ ...editing, image_url: asset.url });
        }}
      />
    </div>
  );
}
