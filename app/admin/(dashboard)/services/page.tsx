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
import type { Service } from '@/lib/types';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { TransparentSelect } from '@/components/ui/transparent-select';

const ICONS = [
  'compass',
  'building-2',
  'book-open',
  'file-text',
  'award',
  'stamp',
  'plane',
  'heart-handshake',
  'users',
  'briefcase',
];

interface FormState {
  id?: string;
  title: string;
  slug: string;
  icon: string;
  short_description: string;
  expect: string;
  how_we_help: string;
  highlights_text: string;
  sort_order: number;
  is_published: boolean;
}

const EMPTY_FORM: FormState = {
  title: '',
  slug: '',
  icon: 'compass',
  short_description: '',
  expect: '',
  how_we_help: '',
  highlights_text: '',
  sort_order: 8,
  is_published: true,
};

export default function AdminServicesPage() {
  const [items, setItems] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/content/services');
      const data = (await res.json()) as { items?: Service[] };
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
      (s) => !q || `${s.title} ${s.short_description}`.toLowerCase().includes(q)
    );
  }, [items, search]);

  function openEdit(s: Service) {
    const c = s.content || {};
    setEditing({
      id: s.id,
      title: s.title,
      slug: s.slug,
      icon: s.icon || 'compass',
      short_description: s.short_description || '',
      expect: typeof c.expect === 'string' ? c.expect : '',
      how_we_help: typeof c.how_we_help === 'string' ? c.how_we_help : '',
      highlights_text: Array.isArray(c.highlights)
        ? (c.highlights as string[]).join('\n')
        : '',
      sort_order: s.sort_order ?? 0,
      is_published: s.is_published,
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setNotice(null);
    const payload = {
      title: editing.title,
      slug: editing.slug,
      icon: editing.icon,
      short_description: editing.short_description,
      sort_order: Number(editing.sort_order) || 0,
      is_published: editing.is_published,
      content: {
        expect: editing.expect,
        how_we_help: editing.how_we_help,
        highlights: editing.highlights_text
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean),
      },
    };
    try {
      const url = editing.id
        ? `/api/admin/content/services/${editing.id}`
        : '/api/admin/content/services';
      const res = await fetch(url, {
        method: editing.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not save service.' });
        return;
      }
      setEditing(null);
      setNotice({ type: 'ok', text: 'Service saved.' });
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(s: Service) {
    await fetch(`/api/admin/content/services/${s.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...s, is_published: !s.is_published }),
    });
    await load();
  }

  async function handleDelete(s: Service) {
    if (!window.confirm(`Permanently delete service "${s.title}"?`)) return;
    await fetch(`/api/admin/content/services/${s.id}`, { method: 'DELETE' });
    setNotice({ type: 'ok', text: `Deleted "${s.title}".` });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-navy-700">Services</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Edit PENTA&apos;s education consultancy services and individual service detail pages.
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
          Add Service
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
              {editing.id ? `Edit ${editing.title}` : 'Add Service'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-1.5 hover:bg-offwhite">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Service Title *</label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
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
              <label className="mb-1 block text-xs font-semibold text-navy-700">Order</label>
              <input
                type="number"
                value={editing.sort_order}
                onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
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
            <label className="mb-1 block text-xs font-semibold text-navy-700">
              What Students Can Expect
            </label>
            <textarea
              rows={3}
              value={editing.expect}
              onChange={(e) => setEditing({ ...editing, expect: e.target.value })}
              className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">
              How PENTA Guides You
            </label>
            <textarea
              rows={3}
              value={editing.how_we_help}
              onChange={(e) => setEditing({ ...editing, how_we_help: e.target.value })}
              className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">
              Key Highlights (one bullet per line, optional)
            </label>
            <textarea
              rows={3}
              value={editing.highlights_text}
              onChange={(e) => setEditing({ ...editing, highlights_text: e.target.value })}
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
                {saving ? 'Saving…' : 'Save Service'}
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
                placeholder="Search services…"
                className="h-9 w-full rounded-lg border border-input bg-offwhite pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Loading services…</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col rounded-2xl border border-navy-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-navy-700">{s.title}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        s.is_published
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {s.is_published ? 'Live' : 'Hidden'}
                    </span>
                  </div>
                  <p className="mt-2 flex-1 line-clamp-2 text-xs text-muted-foreground">
                    {s.short_description}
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
                      href={`/services/${s.slug}`}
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
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
