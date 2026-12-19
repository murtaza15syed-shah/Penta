'use client';

import { useEffect, useState } from 'react';
import { Image as ImageIcon, Upload, Search, X, Check } from 'lucide-react';
import type { MediaAsset } from '@/lib/types';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: MediaAsset) => void;
}) {
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function loadMedia() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/media?q=${encodeURIComponent(search)}`);
      const data = (await res.json()) as { items?: MediaAsset[]; error?: string };
      if (!res.ok) setError(data.error || 'Could not load images.');
      else setItems(data.items ?? []);
    } catch {
      setError('Network error while loading Media Library.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (open) loadMedia();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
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
        onSelect(data.item);
        onClose();
      }
    } catch {
      setError('Could not upload image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-navy-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-gold-600" />
            <h2 className="text-lg font-semibold text-navy-700">Choose Image from Media Library</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image picker"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-offwhite"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-b border-navy-100 bg-offwhite px-6 py-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadMedia()}
              placeholder="Search uploaded images…"
              className="h-9 w-full rounded-lg border border-input bg-white pl-9 pr-3 text-sm focus:border-navy-600 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={loadMedia}
            className="rounded-lg border border-navy-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-700 hover:bg-navy-50"
          >
            Search
          </button>
          <RectangleButtons
            variant="launch-button"
            mode="dark"
            tone="navy"
            size="sm"
            as="label"
            leadingIcon={<Upload className="h-3.5 w-3.5" />}
          >
            {uploading ? 'Uploading…' : 'Upload New Image'}
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </RectangleButtons>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <p className="mb-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>
          )}
          {loading ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Loading images…</p>
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-navy-200 py-12 text-center">
              <p className="text-sm font-medium text-navy-700">No images in your library yet.</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Click &ldquo;Upload New Image&rdquo; above to upload JPG, PNG or WebP images (up to 5 MB).
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {items.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onSelect(asset);
                    onClose();
                  }}
                  className="group overflow-hidden rounded-xl border border-navy-100 bg-white text-left transition hover:border-gold-500 hover:shadow-md"
                >
                  <div className="relative h-28 w-full bg-offwhite">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={asset.url}
                      alt={asset.alt_text || asset.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute right-2 top-2 hidden rounded-full bg-gold-500 p-1 text-navy-900 group-hover:inline-flex">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-xs font-semibold text-navy-700">
                      {asset.title || asset.file_name || 'Image'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
