'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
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
import type { BlogPost } from '@/lib/types';
import { MediaPickerModal } from '@/components/admin/media-picker-modal';

interface FormState {
  id?: string;
  title: string;
  slug: string;
  category: string;
  author_name: string;
  read_time_minutes: number;
  cover_image_url: string;
  excerpt: string;
  body: string;
  seo_title: string;
  seo_description: string;
  is_published: boolean;
  is_sample: boolean;
}

const EMPTY_FORM: FormState = {
  title: '',
  slug: '',
  category: 'Study Abroad Guide',
  author_name: 'PENTA Guidance Team',
  read_time_minutes: 4,
  cover_image_url: '',
  excerpt: '',
  body: '',
  seo_title: '',
  seo_description: '',
  is_published: true,
  is_sample: false,
};

export default function AdminBlogPage() {
  const [items, setItems] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/content/blog');
      const data = (await res.json()) as { items?: BlogPost[] };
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
      (p) => !q || `${p.title} ${p.category} ${p.excerpt}`.toLowerCase().includes(q)
    );
  }, [items, search]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setNotice(null);
    const payload = {
      ...editing,
      read_time_minutes: Number(editing.read_time_minutes) || 4,
      published_at: editing.is_published ? new Date().toISOString() : null,
    };
    try {
      const url = editing.id
        ? `/api/admin/content/blog/${editing.id}`
        : '/api/admin/content/blog';
      const res = await fetch(url, {
        method: editing.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not save article.' });
        return;
      }
      setEditing(null);
      setNotice({ type: 'ok', text: 'Article saved.' });
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(p: BlogPost) {
    await fetch(`/api/admin/content/blog/${p.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...p,
        is_published: !p.is_published,
        published_at: !p.is_published ? p.published_at || new Date().toISOString() : p.published_at,
      }),
    });
    await load();
  }

  async function handleDelete(p: BlogPost) {
    if (!window.confirm(`Permanently delete article "${p.title}"?`)) return;
    await fetch(`/api/admin/content/blog/${p.id}`, { method: 'DELETE' });
    setNotice({ type: 'ok', text: `Deleted "${p.title}".` });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-navy-700">Blog &amp; Study Guides</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Publish helpful articles on admissions, IELTS/PTE preparation, scholarships and visas.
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
          New Article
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
              {editing.id ? `Edit: ${editing.title}` : 'Write New Article'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-1.5 hover:bg-offwhite">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Article Title *</label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Category</label>
              <input
                type="text"
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                placeholder="Study Abroad Guide, Test Preparation, Scholarships"
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Author Name</label>
              <input
                type="text"
                value={editing.author_name}
                onChange={(e) => setEditing({ ...editing, author_name: e.target.value })}
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Read Time (mins)</label>
              <input
                type="number"
                min={1}
                max={60}
                value={editing.read_time_minutes}
                onChange={(e) =>
                  setEditing({ ...editing, read_time_minutes: Number(e.target.value) })
                }
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">Cover Image</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={editing.cover_image_url}
                onChange={(e) => setEditing({ ...editing, cover_image_url: e.target.value })}
                className="h-10 flex-1 rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
              <button
                type="button"
                onClick={() => setMediaOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-navy-200 px-3 text-xs font-semibold text-navy-700"
              >
                <ImageIcon className="h-4 w-4 text-gold-600" /> Choose Image
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">Short Summary / Excerpt</label>
            <textarea
              rows={2}
              value={editing.excerpt}
              onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
              className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">Article Content *</label>
            <textarea
              rows={10}
              required
              value={editing.body}
              onChange={(e) => setEditing({ ...editing, body: e.target.value })}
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
              Publish on Website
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
                {saving ? 'Saving…' : 'Save Article'}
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
                placeholder="Search articles…"
                className="h-9 w-full rounded-lg border border-input bg-offwhite pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Loading articles…</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filtered.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col rounded-2xl border border-navy-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[10px] font-bold text-gold-800">
                        {p.category}
                      </span>
                      <h3 className="mt-2 font-semibold text-navy-700">{p.title}</h3>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        p.is_published
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {p.is_published ? 'Live' : 'Draft'}
                    </span>
                  </div>
                  <p className="mt-2 flex-1 line-clamp-2 text-xs text-muted-foreground">{p.excerpt}</p>
                  <div className="mt-4 flex items-center gap-1.5 border-t border-navy-50 pt-3">
                    <RectangleButtons
                      variant="launch-button"
                      mode="dark"
                      tone="navy"
                      size="xs"
                      type="button"
                      onClick={() => setEditing({ ...p })}
                      leadingIcon={<Edit3 className="h-3.5 w-3.5" />}
                    >
                      Edit
                    </RectangleButtons>
                    <button
                      type="button"
                      onClick={() => togglePublish(p)}
                      className="inline-flex items-center gap-1 rounded-full border border-navy-200 px-3 py-1.5 text-xs font-semibold text-navy-700"
                    >
                      {p.is_published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {p.is_published ? 'Hide' : 'Publish'}
                    </button>
                    <Link
                      href={`/blog/${p.slug}`}
                      target="_blank"
                      className="rounded-full p-1.5 text-navy-600 hover:bg-offwhite"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(p)}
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
        onSelect={(asset) => editing && setEditing({ ...editing, cover_image_url: asset.url })}
      />
    </div>
  );
}
