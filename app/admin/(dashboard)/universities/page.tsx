'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Star,
  Eye,
  EyeOff,
  Save,
  X,
  Image as ImageIcon,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type { Destination, University } from '@/lib/types';
import { MediaPickerModal } from '@/components/admin/media-picker-modal';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { TransparentSelect } from '@/components/ui/transparent-select';

interface FormState {
  id?: string;
  name: string;
  slug: string;
  destination_id: string;
  city: string;
  description: string;
  logo_url: string;
  image_url: string;
  website_url: string;
  study_fields_text: string;
  admission_notes: string;
  is_featured: boolean;
  is_published: boolean;
  is_sample: boolean;
}

const EMPTY_FORM: FormState = {
  name: '',
  slug: '',
  destination_id: '',
  city: '',
  description: '',
  logo_url: '',
  image_url: '',
  website_url: '',
  study_fields_text: '',
  admission_notes: '',
  is_featured: false,
  is_published: true,
  is_sample: false,
};

export default function AdminUniversitiesPage() {
  const [items, setItems] = useState<University[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [destFilter, setDestFilter] = useState('');
  const [homepageOnlyFilter, setHomepageOnlyFilter] = useState(false);
  const [editing, setEditing] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [pickerTarget, setPickerTarget] = useState<'logo_url' | 'image_url' | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const MAX_HOMEPAGE_UNIVERSITIES = 4;

  const homepageCount = useMemo(
    () => items.filter((u) => u.is_featured).length,
    [items]
  );

  async function load() {
    setLoading(true);
    try {
      const [uRes, dRes] = await Promise.all([
        fetch('/api/admin/content/universities'),
        fetch('/api/admin/content/destinations'),
      ]);
      const uData = (await uRes.json()) as { items?: University[] };
      const dData = (await dRes.json()) as { items?: Destination[] };
      setItems(uData.items ?? []);
      setDestinations(dData.items ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((u) => {
      if (homepageOnlyFilter && !u.is_featured) return false;
      if (destFilter && u.destination_id !== destFilter) return false;
      if (q && !`${u.name} ${u.city || ''} ${u.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, search, destFilter, homepageOnlyFilter]);

  function openEdit(u: University) {
    const c = (u.content ?? {}) as Record<string, unknown>;
    setEditing({
      id: u.id,
      name: u.name,
      slug: u.slug,
      destination_id: u.destination_id || '',
      city: u.city || '',
      description: u.description || '',
      logo_url: u.logo_url || '',
      image_url: u.image_url || '',
      website_url: u.website_url || '',
      study_fields_text: (u.study_fields ?? []).join(', '),
      admission_notes: typeof c.admission_notes === 'string' ? c.admission_notes : '',
      is_featured: u.is_featured,
      is_published: u.is_published,
      is_sample: u.is_sample,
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
      destination_id: editing.destination_id || null,
      city: editing.city,
      description: editing.description,
      logo_url: editing.logo_url,
      image_url: editing.image_url,
      website_url: editing.website_url,
      study_fields: editing.study_fields_text
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      content: { admission_notes: editing.admission_notes },
      is_featured: editing.is_featured,
      is_published: editing.is_published,
      is_sample: editing.is_sample,
    };
    try {
      const url = editing.id
        ? `/api/admin/content/universities/${editing.id}`
        : '/api/admin/content/universities';
      const res = await fetch(url, {
        method: editing.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not save university.' });
        return;
      }
      setEditing(null);
      setNotice({ type: 'ok', text: 'University saved.' });
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(u: University) {
    await fetch(`/api/admin/content/universities/${u.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...u,
        destination: undefined,
        is_published: !u.is_published,
      }),
    });
    await load();
  }

  async function toggleHomepage(u: University) {
    const nextFeatured = !u.is_featured;
    if (nextFeatured && homepageCount >= MAX_HOMEPAGE_UNIVERSITIES) {
      setNotice({
        type: 'err',
        text: `Only ${MAX_HOMEPAGE_UNIVERSITIES} universities can be shown on the homepage at once. Remove one from the homepage first.`,
      });
      return;
    }
    setTogglingId(u.id);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/content/universities/${u.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...u,
          destination: undefined,
          is_featured: nextFeatured,
          is_published: nextFeatured ? true : u.is_published,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({
          type: 'err',
          text: data.error || 'Could not update homepage selection.',
        });
        return;
      }
      setNotice({
        type: 'ok',
        text: nextFeatured
          ? `Added "${u.name}" to the Homepage Popular Universities section.`
          : `Removed "${u.name}" from the Homepage.`,
      });
      await load();
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDelete(u: University) {
    if (!window.confirm(`Permanently delete "${u.name}"?`)) return;
    const res = await fetch(`/api/admin/content/universities/${u.id}`, { method: 'DELETE' });
    if (res.ok) {
      setNotice({ type: 'ok', text: `Deleted "${u.name}".` });
      await load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-navy-700">Universities Directory</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Add, edit or unpublish universities and choose up to 4 to show on the homepage. Only add
            verified information and never imply unverified partnerships.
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
          Add University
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
              {editing.id ? `Edit ${editing.name}` : 'Add New University'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-1.5 hover:bg-offwhite">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">University Name *</label>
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
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Destination Country</label>
              <TransparentSelect
                value={editing.destination_id}
                onChange={(e) => setEditing({ ...editing, destination_id: e.target.value })}
                className="h-10 w-full rounded-lg px-3 text-sm"
              >
                <option value="">Select destination…</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </TransparentSelect>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">City</label>
              <input
                type="text"
                value={editing.city}
                onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                placeholder="e.g. London, Toronto, Melbourne"
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Official Website Link</label>
              <input
                type="url"
                value={editing.website_url}
                onChange={(e) => setEditing({ ...editing, website_url: e.target.value })}
                placeholder="https://www.university.edu"
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                Study Fields (comma separated)
              </label>
              <input
                type="text"
                value={editing.study_fields_text}
                onChange={(e) => setEditing({ ...editing, study_fields_text: e.target.value })}
                placeholder="Computing, Business, Engineering"
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">University Logo</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editing.logo_url}
                  onChange={(e) => setEditing({ ...editing, logo_url: e.target.value })}
                  className="h-10 flex-1 rounded-lg border border-input bg-offwhite px-3 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setPickerTarget('logo_url')}
                  className="inline-flex items-center gap-1 rounded-lg border border-navy-200 px-3 text-xs font-semibold text-navy-700"
                >
                  <ImageIcon className="h-4 w-4 text-gold-600" /> Pick
                </button>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Campus Photo</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editing.image_url}
                  onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                  className="h-10 flex-1 rounded-lg border border-input bg-offwhite px-3 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setPickerTarget('image_url')}
                  className="inline-flex items-center gap-1 rounded-lg border border-navy-200 px-3 text-xs font-semibold text-navy-700"
                >
                  <ImageIcon className="h-4 w-4 text-gold-600" /> Pick
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">University Description</label>
            <textarea
              rows={4}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">
              General Admission Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={editing.admission_notes}
              onChange={(e) => setEditing({ ...editing, admission_notes: e.target.value })}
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
                {saving ? 'Saving…' : 'Save University'}
              </RectangleButtons>
            </div>
          </div>
        </form>
      ) : (
        <>
          {/* Homepage 5-Slot Selection Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold-300/70 bg-gradient-to-r from-navy-800 via-navy-700 to-navy-800 px-5 py-4 text-white shadow-sm">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gold-500 text-navy-950">
                <Star className="h-4 w-4 fill-current" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">
                  Homepage Popular Universities: {homepageCount} / {MAX_HOMEPAGE_UNIVERSITIES} Selected
                </p>
                <p className="text-xs text-navy-200">
                  Use the &ldquo;Add to Homepage&rdquo; button under any university below to choose
                  which 4 appear on the homepage.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {Array.from({ length: MAX_HOMEPAGE_UNIVERSITIES }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-2.5 w-6 rounded-full transition-colors ${
                      idx < homepageCount ? 'bg-gold-400' : 'bg-white/20'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setHomepageOnlyFilter((v) => !v)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  homepageOnlyFilter
                    ? 'bg-gold-500 text-navy-950'
                    : 'border border-white/25 bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {homepageOnlyFilter ? 'Showing Homepage Only' : 'Filter: Homepage Only'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 rounded-2xl border border-navy-100 bg-white p-4 shadow-sm">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search universities…"
                className="h-9 w-full rounded-lg border border-input bg-offwhite pl-9 pr-3 text-sm"
              />
            </div>
            <TransparentSelect
              value={destFilter}
              onChange={(e) => setDestFilter(e.target.value)}
              className="h-9 rounded-lg px-3 text-sm"
            >
              <option value="">All Destinations</option>
              {destinations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </TransparentSelect>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Loading universities…</p>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-12 text-center">
              <p className="text-sm font-semibold text-navy-700">No universities added yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Click &ldquo;Add University&rdquo; above to publish your first verified university listing.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-col rounded-2xl border border-navy-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-navy-700">{u.name}</h3>
                      {u.destination && (
                        <p className="text-xs text-gold-700">
                          {u.destination.name}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {u.is_featured && (
                        <span className="rounded-full bg-gold-100 px-2 py-0.5 text-[10px] font-bold text-gold-800" title="Shown on Homepage">
                          Homepage
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          u.is_published
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {u.is_published ? 'Live' : 'Draft'}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2.5 flex-1 line-clamp-2 text-xs text-muted-foreground">
                    {u.description}
                  </p>
                  <div className="mt-4 space-y-2.5 border-t border-navy-50 pt-3">
                    <button
                      type="button"
                      disabled={
                        togglingId === u.id ||
                        (!u.is_featured && homepageCount >= MAX_HOMEPAGE_UNIVERSITIES)
                      }
                      onClick={() => toggleHomepage(u)}
                      className={`flex w-full items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        u.is_featured
                          ? 'bg-gold-100 text-gold-900 ring-1 ring-gold-400/70 hover:bg-gold-200'
                          : 'border border-navy-200 bg-offwhite text-navy-700 hover:border-gold-400 hover:bg-gold-50'
                      }`}
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${
                          u.is_featured ? 'fill-gold-600 text-gold-600' : 'text-gold-600'
                        }`}
                      />
                      {togglingId === u.id
                        ? 'Updating…'
                        : u.is_featured
                          ? 'On Homepage (Click to Remove)'
                          : homepageCount >= MAX_HOMEPAGE_UNIVERSITIES
                            ? 'Homepage Full (4/4 Selected)'
                            : 'Add to Homepage'}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <RectangleButtons
                        variant="launch-button"
                        mode="dark"
                        tone="navy"
                        size="xs"
                        type="button"
                        onClick={() => openEdit(u)}
                        leadingIcon={<Edit3 className="h-3.5 w-3.5" />}
                      >
                        Edit
                      </RectangleButtons>
                      <button
                        type="button"
                        onClick={() => togglePublish(u)}
                        className="inline-flex items-center gap-1 rounded-full border border-navy-200 px-3 py-1.5 text-xs font-semibold text-navy-700"
                      >
                        {u.is_published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        {u.is_published ? 'Hide' : 'Publish'}
                      </button>
                      <Link
                        href={`/universities/${u.slug}`}
                        target="_blank"
                        className="rounded-full p-1.5 text-navy-600 hover:bg-offwhite"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(u)}
                        className="ml-auto rounded-full p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        onSelect={(asset) => {
          if (editing && pickerTarget) {
            setEditing({ ...editing, [pickerTarget]: asset.url });
          }
        }}
      />
    </div>
  );
}
