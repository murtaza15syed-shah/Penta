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
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type { Scholarship } from '@/lib/types';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { TransparentSelect } from '@/components/ui/transparent-select';

interface FormState {
  id?: string;
  title: string;
  slug: string;
  country: string;
  university: string;
  funding_type: string;
  study_level: string;
  funding: string;
  deadline: string;
  official_link: string;
  description: string;
  eligibility: string;
  is_published: boolean;
  is_sample: boolean;
}

const EMPTY_FORM: FormState = {
  title: '',
  slug: '',
  country: '',
  university: '',
  funding_type: 'Partial Tuition',
  study_level: 'Postgraduate',
  funding: '',
  deadline: '',
  official_link: '',
  description: '',
  eligibility: '',
  is_published: true,
  is_sample: false,
};

export default function AdminScholarshipsPage() {
  const [items, setItems] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const today = new Date().toISOString().slice(0, 10);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/content/scholarships');
      const data = (await res.json()) as { items?: Scholarship[] };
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
      (s) => !q || `${s.title} ${s.country} ${s.university}`.toLowerCase().includes(q)
    );
  }, [items, search]);

  function openEdit(s: Scholarship) {
    setEditing({
      id: s.id,
      title: s.title,
      slug: s.slug,
      country: s.country || '',
      university: s.university || '',
      funding_type: s.funding_type || '',
      study_level: s.study_level || '',
      funding: s.funding || '',
      deadline: s.deadline || '',
      official_link: s.official_link || '',
      description: s.description || '',
      eligibility: s.eligibility || '',
      is_published: s.is_published,
      is_sample: s.is_sample,
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setNotice(null);
    const payload = {
      ...editing,
      deadline: editing.deadline || null,
    };
    try {
      const url = editing.id
        ? `/api/admin/content/scholarships/${editing.id}`
        : '/api/admin/content/scholarships';
      const res = await fetch(url, {
        method: editing.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not save scholarship.' });
        return;
      }
      setEditing(null);
      setNotice({ type: 'ok', text: 'Scholarship saved.' });
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(s: Scholarship) {
    await fetch(`/api/admin/content/scholarships/${s.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...s, is_published: !s.is_published }),
    });
    await load();
  }

  async function handleDelete(s: Scholarship) {
    if (!window.confirm(`Permanently delete scholarship "${s.title}"?`)) return;
    await fetch(`/api/admin/content/scholarships/${s.id}`, { method: 'DELETE' });
    setNotice({ type: 'ok', text: `Deleted "${s.title}".` });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-navy-700">Scholarships</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Publish verified scholarship opportunities with official links and deadlines. Expired
            deadlines are highlighted automatically.
          </p>
        </div>
        <RectangleButtons
          variant="launch-button"
          mode="dark"
          tone="navy"
          size="md"
          type="button"
          onClick={() => setEditing({ ...EMPTY_FORM })}
          leadingIcon={<Plus className="h-4 w-4" />}
        >
          Add Scholarship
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
              {editing.id ? `Edit ${editing.title}` : 'Add Verified Scholarship'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-1.5 hover:bg-offwhite">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Scholarship Title *</label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Country</label>
              <input
                type="text"
                value={editing.country}
                onChange={(e) => setEditing({ ...editing, country: e.target.value })}
                placeholder="e.g. United Kingdom, Germany"
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                University or Awarding Body
              </label>
              <input
                type="text"
                value={editing.university}
                onChange={(e) => setEditing({ ...editing, university: e.target.value })}
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Funding Type</label>
              <TransparentSelect
                value={editing.funding_type}
                onChange={(e) => setEditing({ ...editing, funding_type: e.target.value })}
                className="h-10 w-full rounded-lg px-3 text-sm"
              >
                <option value="">Select…</option>
                <option value="Full Funding">Full Funding</option>
                <option value="Partial Tuition">Partial Tuition</option>
                <option value="Merit Award">Merit Award</option>
                <option value="Stipend & Tuition">Stipend &amp; Tuition</option>
              </TransparentSelect>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                Application Deadline (leave blank if rolling)
              </label>
              <input
                type="date"
                value={editing.deadline}
                onChange={(e) => setEditing({ ...editing, deadline: e.target.value })}
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                Official Application Link
              </label>
              <input
                type="url"
                value={editing.official_link}
                onChange={(e) => setEditing({ ...editing, official_link: e.target.value })}
                placeholder="https://..."
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">
              Funding Details (Verified Information Only)
            </label>
            <input
              type="text"
              value={editing.funding}
              onChange={(e) => setEditing({ ...editing, funding: e.target.value })}
              className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">Description</label>
            <textarea
              rows={3}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">Eligibility Criteria</label>
            <textarea
              rows={3}
              value={editing.eligibility}
              onChange={(e) => setEditing({ ...editing, eligibility: e.target.value })}
              className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
            />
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
                {saving ? 'Saving…' : 'Save Scholarship'}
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
                placeholder="Search scholarships…"
                className="h-9 w-full rounded-lg border border-input bg-offwhite pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Loading scholarships…</p>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-12 text-center">
              <p className="text-sm font-semibold text-navy-700">No scholarships published yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add verified scholarship listings using the button above.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filtered.map((s) => {
                const expired = Boolean(s.deadline && s.deadline < today);
                return (
                  <div
                    key={s.id}
                    className="flex flex-col rounded-2xl border border-navy-100 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-navy-700">{s.title}</h3>
                        <p className="text-xs text-gold-700">
                          {[s.university, s.country].filter(Boolean).join(' • ')}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        {expired && (
                          <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                            Expired
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            s.is_published
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {s.is_published ? 'Live' : 'Draft'}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Deadline: {s.deadline || 'Verify on official site'}
                    </p>
                    <div className="mt-4 flex items-center gap-1.5 border-t border-navy-50 pt-3">
                      <RectangleButtons
                        variant="launch-button"
                        mode="dark"
                        tone="navy"
                        size="xs"
                        type="button"
                        onClick={() => openEdit(s)}
                        leadingIcon={<Edit3 className="h-3.5 w-3.5" />}
                      >
                        Edit
                      </RectangleButtons>
                      <button
                        type="button"
                        onClick={() => togglePublish(s)}
                        className="inline-flex items-center gap-1 rounded-full border border-navy-200 px-3 py-1.5 text-xs font-semibold text-navy-700"
                      >
                        {s.is_published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        {s.is_published ? 'Hide' : 'Publish'}
                      </button>
                      <Link
                        href={`/scholarships/${s.slug}`}
                        target="_blank"
                        className="rounded-full p-1.5 text-navy-600 hover:bg-offwhite"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(s)}
                        className="ml-auto rounded-full p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
