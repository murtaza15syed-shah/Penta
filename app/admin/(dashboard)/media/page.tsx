'use client';

import { useEffect, useState } from 'react';
import {
  Upload,
  Search,
  Trash2,
  Copy,
  Check,
  Image as ImageIcon,
  Save,
  Link2,
  AlertCircle,
} from 'lucide-react';
import type { MediaAsset } from '@/lib/types';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

export default function AdminMediaPage() {
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [externalUrl, setExternalUrl] = useState('');
  const [externalTitle, setExternalTitle] = useState('');
  const [selected, setSelected] = useState<MediaAsset | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAlt, setEditAlt] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadMedia(q = search) {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/media?q=${encodeURIComponent(q)}`);
      const data = (await res.json()) as { items?: MediaAsset[]; error?: string };
      if (!res.ok) setError(data.error || 'Could not load Media Library.');
      else setItems(data.items ?? []);
    } catch {
      setError('Network error while loading images.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMedia('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    setSuccess('');
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('title', file.name.replace(/\.[^.]+$/, ''));
      const res = await fetch('/api/admin/media', { method: 'POST', body: form });
      const data = (await res.json()) as { item?: MediaAsset; error?: string };
      if (!res.ok) {
        setError(data.error || 'Upload failed.');
      } else if (data.item) {
        setItems((prev) => [data.item!, ...prev]);
        setSuccess('Image uploaded to Media Library.');
      }
    } catch {
      setError('Upload failed due to a network error.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleAddExternalUrl(e: React.FormEvent) {
    e.preventDefault();
    if (!externalUrl.trim()) return;
    setUploading(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch('/api/admin/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: externalUrl.trim(),
          title: externalTitle.trim() || 'Website Image',
          alt_text: externalTitle.trim(),
        }),
      });
      const data = (await res.json()) as { item?: MediaAsset; error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not add image URL.');
      } else if (data.item) {
        setItems((prev) => [data.item!, ...prev]);
        setExternalUrl('');
        setExternalTitle('');
        setSuccess('Image saved to Media Library.');
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveMeta() {
    if (!selected) return;
    setError('');
    const res = await fetch(`/api/admin/media/${selected.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: editTitle, alt_text: editAlt }),
    });
    const data = (await res.json()) as { item?: MediaAsset; error?: string };
    if (!res.ok) {
      setError(data.error || 'Could not update image details.');
      return;
    }
    if (data.item) {
      setItems((prev) => prev.map((x) => (x.id === data.item!.id ? data.item! : x)));
      setSelected(data.item);
      setSuccess('Image title and alt text saved.');
    }
  }

  async function handleDelete(item: MediaAsset) {
    if (
      !window.confirm(
        `Delete "${item.title || item.file_name || 'this image'}"? Make sure it is not currently used on a live page.`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/admin/media/${item.id}`, { method: 'DELETE' });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== item.id));
      if (selected?.id === item.id) setSelected(null);
      setSuccess('Image deleted.');
    } else {
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      setError(d.error || 'Could not delete image.');
    }
  }

  function copyUrl(item: MediaAsset) {
    navigator.clipboard.writeText(item.url).catch(() => {});
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(''), 1800);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-navy-700">Media Library</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload and manage photos, logos and banners used across your website (JPG, PNG, WebP,
            SVG up to 5 MB).
          </p>
        </div>
        <RectangleButtons
          variant="launch-button"
          mode="dark"
          tone="navy"
          size="md"
          as="label"
          leadingIcon={<Upload className="h-4 w-4" />}
        >
          {uploading ? 'Uploading…' : 'Upload Image'}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            disabled={uploading}
            className="hidden"
          />
        </RectangleButtons>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {success}
        </div>
      )}

      {/* Search + Add External Image */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex gap-2 rounded-2xl border border-navy-100 bg-white p-4 shadow-sm">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadMedia(search)}
              placeholder="Search images by title or alt text…"
              className="h-9 w-full rounded-lg border border-input bg-offwhite pl-9 pr-3 text-sm"
            />
          </div>
          <RectangleButtons
            variant="launch-button"
            mode="dark"
            tone="navy"
            size="sm"
            type="button"
            onClick={() => loadMedia(search)}
          >
            Search
          </RectangleButtons>
        </div>

        <form
          onSubmit={handleAddExternalUrl}
          className="flex flex-wrap gap-2 rounded-2xl border border-navy-100 bg-white p-4 shadow-sm"
        >
          <div className="relative flex-1 min-w-[180px]">
            <Link2 className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="url"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="Or save an image URL (https://…)"
              className="h-9 w-full rounded-lg border border-input bg-offwhite pl-9 pr-3 text-sm"
            />
          </div>
          <input
            type="text"
            value={externalTitle}
            onChange={(e) => setExternalTitle(e.target.value)}
            placeholder="Title"
            className="h-9 w-32 rounded-lg border border-input bg-offwhite px-3 text-sm"
          />
          <button
            type="submit"
            disabled={uploading || !externalUrl.trim()}
            className="rounded-lg border border-navy-200 px-3.5 text-xs font-semibold text-navy-700 hover:bg-navy-50 disabled:opacity-50"
          >
            Save URL
          </button>
        </form>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {loading ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Loading media…</p>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-12 text-center">
              <ImageIcon className="mx-auto h-10 w-10 text-navy-300" />
              <p className="mt-3 text-sm font-semibold text-navy-700">No images uploaded yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Upload images using the button above so you can reuse them across pages and cards.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelected(item);
                    setEditTitle(item.title || '');
                    setEditAlt(item.alt_text || '');
                  }}
                  className={`cursor-pointer overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:shadow-md ${
                    selected?.id === item.id ? 'border-gold-500 ring-2 ring-gold-300' : 'border-navy-100'
                  }`}
                >
                  <div className="h-36 w-full bg-offwhite">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.url}
                      alt={item.alt_text || item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 p-3">
                    <p className="truncate text-xs font-semibold text-navy-700">
                      {item.title || item.file_name || 'Untitled'}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        copyUrl(item);
                      }}
                      title="Copy image link"
                      className="rounded p-1 text-navy-600 hover:bg-offwhite"
                    >
                      {copiedId === item.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4">
          {selected ? (
            <div className="sticky top-24 space-y-4 rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
              <h2 className="text-base font-semibold text-navy-700">Image Details</h2>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selected.url}
                alt={selected.alt_text || selected.title}
                className="h-44 w-full rounded-xl border border-navy-100 object-cover"
              />
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-700">Image Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="h-9 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-700">
                  Alternative Text (for SEO &amp; Accessibility)
                </label>
                <input
                  type="text"
                  value={editAlt}
                  onChange={(e) => setEditAlt(e.target.value)}
                  placeholder="Describe what appears in this image"
                  className="h-9 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                />
              </div>
              <div className="flex gap-2">
                <RectangleButtons
                  variant="launch-button"
                  mode="dark"
                  tone="navy"
                  size="sm"
                  type="button"
                  onClick={handleSaveMeta}
                  className="flex-1"
                  surfaceClassName="w-full"
                  leadingIcon={<Save className="h-3.5 w-3.5" />}
                >
                  Save Details
                </RectangleButtons>
                <button
                  type="button"
                  onClick={() => handleDelete(selected)}
                  className="inline-flex items-center justify-center gap-1 rounded-full border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-8 text-center text-xs text-muted-foreground">
              Click any image to preview it, edit its title/alt text, copy its link or delete it.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
