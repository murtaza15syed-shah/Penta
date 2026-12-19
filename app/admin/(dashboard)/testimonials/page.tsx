'use client';

import { useEffect, useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Save,
  X,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type { Testimonial } from '@/lib/types';
import { MediaPickerModal } from '@/components/admin/media-picker-modal';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

interface FormState {
  id?: string;
  student_name: string;
  photo_url: string;
  testimonial: string;
  destination: string;
  university: string;
  sort_order: number;
  is_published: boolean;
  is_sample: boolean;
}

const EMPTY_FORM: FormState = {
  student_name: '',
  photo_url: '',
  testimonial: '',
  destination: '',
  university: '',
  sort_order: 1,
  is_published: false,
  is_sample: false,
};

export default function AdminTestimonialsPage() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/content/testimonials');
      const data = (await res.json()) as { items?: Testimonial[] };
      setItems(data.items ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setNotice(null);
    try {
      const url = editing.id
        ? `/api/admin/content/testimonials/${editing.id}`
        : '/api/admin/content/testimonials';
      const res = await fetch(url, {
        method: editing.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not save student story.' });
        return;
      }
      setEditing(null);
      setNotice({ type: 'ok', text: 'Student story saved.' });
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(t: Testimonial) {
    await fetch(`/api/admin/content/testimonials/${t.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...t, is_published: !t.is_published }),
    });
    await load();
  }

  async function handleDelete(t: Testimonial) {
    if (!window.confirm(`Delete story from "${t.student_name}"?`)) return;
    await fetch(`/api/admin/content/testimonials/${t.id}`, { method: 'DELETE' });
    setNotice({ type: 'ok', text: 'Student story deleted.' });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-navy-700">Student Stories &amp; Testimonials</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Publish genuine, student-approved testimonials. Keep drafts hidden until approved.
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
          Add Student Story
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
              {editing.id ? `Edit Story — ${editing.student_name}` : 'Add Student Story'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-1.5 hover:bg-offwhite">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Student Name *</label>
              <input
                type="text"
                required
                value={editing.student_name}
                onChange={(e) => setEditing({ ...editing, student_name: e.target.value })}
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Destination Country</label>
              <input
                type="text"
                value={editing.destination}
                onChange={(e) => setEditing({ ...editing, destination: e.target.value })}
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">University</label>
              <input
                type="text"
                value={editing.university}
                onChange={(e) => setEditing({ ...editing, university: e.target.value })}
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">Student Photo (Optional)</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={editing.photo_url}
                onChange={(e) => setEditing({ ...editing, photo_url: e.target.value })}
                className="h-10 flex-1 rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
              <button
                type="button"
                onClick={() => setMediaOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-navy-200 px-3 text-xs font-semibold text-navy-700"
              >
                <ImageIcon className="h-4 w-4 text-gold-600" /> Pick Photo
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">Student Testimonial *</label>
            <textarea
              rows={4}
              required
              value={editing.testimonial}
              onChange={(e) => setEditing({ ...editing, testimonial: e.target.value })}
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
              Show on Website (Approved &amp; Real)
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
                {saving ? 'Saving…' : 'Save Story'}
              </RectangleButtons>
            </div>
          </div>
        </form>
      ) : loading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">Loading student stories…</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((t) => (
            <div
              key={t.id}
              className="flex flex-col rounded-2xl border border-navy-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-navy-700">{t.student_name}</h3>
                  <p className="text-xs text-gold-700">
                    {[t.university, t.destination].filter(Boolean).join(' • ')}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    t.is_published
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.is_published ? 'Published' : 'Hidden'}
                </span>
              </div>
              <p className="mt-3 flex-1 text-xs leading-relaxed text-muted-foreground">
                &ldquo;{t.testimonial}&rdquo;
              </p>
              <div className="mt-4 flex items-center gap-1.5 border-t border-navy-50 pt-3">
                <RectangleButtons
                  variant="launch-button"
                  mode="dark"
                  tone="navy"
                  size="xs"
                  type="button"
                  onClick={() => setEditing({ ...t })}
                  leadingIcon={<Edit3 className="h-3.5 w-3.5" />}
                >
                  Edit
                </RectangleButtons>
                <button
                  type="button"
                  onClick={() => togglePublish(t)}
                  className="inline-flex items-center gap-1 rounded-full border border-navy-200 px-3 py-1.5 text-xs font-semibold text-navy-700"
                >
                  {t.is_published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {t.is_published ? 'Hide' : 'Publish'}
                </button>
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

      <MediaPickerModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(asset) => editing && setEditing({ ...editing, photo_url: asset.url })}
      />
    </div>
  );
}
