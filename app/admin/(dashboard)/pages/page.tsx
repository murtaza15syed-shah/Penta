'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Save,
  Send,
  RotateCcw,
  ExternalLink,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  FileText,
} from 'lucide-react';
import type { PageContent } from '@/lib/types';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

export default function AdminPagesPage() {
  const [pages, setPages] = useState<PageContent[]>([]);
  const [selected, setSelected] = useState<PageContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Edit state
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDesc, setSeoDesc] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [content, setContent] = useState<Record<string, unknown>>({});

  async function load(keepSlug?: string) {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/content/pages');
      const data = (await res.json()) as { items?: PageContent[] };
      const list = data.items ?? [];
      setPages(list);
      const target = list.find((p) => p.slug === (keepSlug || selected?.slug)) || list[0];
      if (target) selectPage(target);
    } finally {
      setLoading(false);
    }
  }

  function selectPage(p: PageContent) {
    setSelected(p);
    setTitle(p.title);
    setSubtitle(p.subtitle || '');
    setSeoTitle(p.seo_title || '');
    setSeoDesc(p.seo_description || '');
    setIsPublished(p.is_published);
    const activeContent = (p.draft_content ?? p.content ?? {}) as Record<string, unknown>;
    setContent(JSON.parse(JSON.stringify(activeContent)));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSave(mode: 'draft' | 'publish') {
    if (!selected) return;
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/content/pages/${selected.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: selected.slug,
          page_type: selected.page_type,
          title,
          subtitle,
          seo_title: seoTitle,
          seo_description: seoDesc,
          content,
          is_published: isPublished,
          is_sample: selected.is_sample,
          mode,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not save page.' });
        return;
      }
      setNotice({
        type: 'ok',
        text:
          mode === 'publish'
            ? `"${title}" published to the live website!`
            : `"${title}" saved as draft.`,
      });
      await load(selected.slug);
    } finally {
      setSaving(false);
    }
  }

  async function handleDiscardDraft() {
    if (!selected || !window.confirm('Discard unpublished draft changes for this page?')) return;
    setSaving(true);
    try {
      await fetch(`/api/admin/content/pages/${selected.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'discard_draft' }),
      });
      setNotice({ type: 'ok', text: 'Draft discarded.' });
      await load(selected.slug);
    } finally {
      setSaving(false);
    }
  }

  const updateField = (k: string, v: unknown) => setContent((prev) => ({ ...prev, [k]: v }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-navy-700">Pages &amp; Legal Documents</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Edit About Us, Contact Us, and all legal &amp; disclaimer pages with draft saving and
          instant publishing.
        </p>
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

      {loading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">Loading pages…</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-navy-100 bg-white p-4 shadow-sm">
              <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Select a Page to Edit
              </p>
              <ul className="space-y-1.5">
                {pages.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => selectPage(p)}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
                        selected?.id === p.id
                          ? 'bg-navy-700 font-semibold text-white'
                          : 'text-charcoal hover:bg-offwhite'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <FileText className="h-4 w-4 shrink-0" />
                        <span className="truncate">{p.title}</span>
                      </span>
                      {p.has_unpublished_changes && (
                        <span className="ml-2 rounded-full bg-gold-500 px-2 py-0.5 text-[10px] font-bold text-navy-900">
                          Draft
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-8">
            {selected && (
              <div className="space-y-5 rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy-100 pb-4">
                  <div>
                    <h2 className="text-xl font-semibold text-navy-700">{selected.title}</h2>
                    <p className="text-xs text-muted-foreground">URL: /{selected.slug}</p>
                  </div>
                  <Link
                    href={`/${selected.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-full border border-navy-200 px-3.5 py-1.5 text-xs font-semibold text-navy-700 hover:bg-navy-50"
                  >
                    View Page <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy-700">Page Heading</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy-700">Subtitle</label>
                    <input
                      type="text"
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                    />
                  </div>
                </div>

                {/* About Page Structured Fields */}
                {selected.slug === 'about' && (
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-navy-700">
                        Company Introduction
                      </label>
                      <textarea
                        rows={3}
                        value={String(content.introduction || '')}
                        onChange={(e) => updateField('introduction', e.target.value)}
                        className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-navy-700">Mission</label>
                        <textarea
                          rows={3}
                          value={String(content.mission || '')}
                          onChange={(e) => updateField('mission', e.target.value)}
                          className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-navy-700">Vision</label>
                        <textarea
                          rows={3}
                          value={String(content.vision || '')}
                          onChange={(e) => updateField('vision', e.target.value)}
                          className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-navy-700">
                        Approach to Student Guidance (one point per line)
                      </label>
                      <textarea
                        rows={4}
                        value={
                          Array.isArray(content.approach)
                            ? (content.approach as string[]).join('\n')
                            : ''
                        }
                        onChange={(e) =>
                          updateField(
                            'approach',
                            e.target.value
                              .split('\n')
                              .map((x) => x.trim())
                              .filter(Boolean)
                          )
                        }
                        className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
                      />
                    </div>
                  </div>
                )}

                {/* Contact Page Structured Fields */}
                {selected.slug === 'contact' && (
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-navy-700">
                        Contact Page Introduction
                      </label>
                      <textarea
                        rows={2}
                        value={String(content.introduction || '')}
                        onChange={(e) => updateField('introduction', e.target.value)}
                        className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-navy-700">
                          WhatsApp Card Heading
                        </label>
                        <input
                          type="text"
                          value={String(content.whatsapp_heading || '')}
                          onChange={(e) => updateField('whatsapp_heading', e.target.value)}
                          className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-navy-700">
                          Enquiry Form Heading
                        </label>
                        <input
                          type="text"
                          value={String(content.form_heading || '')}
                          onChange={(e) => updateField('form_heading', e.target.value)}
                          className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-navy-700">
                        WhatsApp Card Text
                      </label>
                      <textarea
                        rows={2}
                        value={String(content.whatsapp_description || '')}
                        onChange={(e) => updateField('whatsapp_description', e.target.value)}
                        className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
                      />
                    </div>
                  </div>
                )}

                {/* Legal / Sections-based Pages */}
                {Array.isArray(content.sections) && (
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-navy-700">
                        Top Notice Banner (leave blank once legal text is finalized)
                      </label>
                      <input
                        type="text"
                        value={String(content.draft_notice || '')}
                        onChange={(e) => updateField('draft_notice', e.target.value)}
                        className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                      />
                    </div>

                    <div className="space-y-3 rounded-xl bg-offwhite p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-navy-700">Document Sections</span>
                        <RectangleButtons
                          variant="launch-button"
                          mode="dark"
                          tone="navy"
                          size="xs"
                          type="button"
                          onClick={() =>
                            updateField('sections', [
                              ...(content.sections as Array<{ heading: string; body: string }>),
                              { heading: 'New Section', body: '' },
                            ])
                          }
                          leadingIcon={<Plus className="h-3 w-3" />}
                        >
                          Add Section
                        </RectangleButtons>
                      </div>
                      {(content.sections as Array<{ heading: string; body: string }>).map(
                        (sec, i) => (
                          <div key={i} className="space-y-2 rounded-lg border border-navy-100 bg-white p-3">
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={sec.heading}
                                onChange={(e) => {
                                  const next = [
                                    ...(content.sections as Array<{ heading: string; body: string }>),
                                  ];
                                  next[i] = { ...next[i], heading: e.target.value };
                                  updateField('sections', next);
                                }}
                                className="h-9 flex-1 rounded-lg border border-input bg-offwhite px-2.5 text-sm font-semibold"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateField(
                                    'sections',
                                    (
                                      content.sections as Array<{ heading: string; body: string }>
                                    ).filter((_, idx) => idx !== i)
                                  )
                                }
                                className="rounded p-1.5 text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                            <textarea
                              rows={3}
                              value={sec.body}
                              onChange={(e) => {
                                const next = [
                                  ...(content.sections as Array<{ heading: string; body: string }>),
                                ];
                                next[i] = { ...next[i], body: e.target.value };
                                updateField('sections', next);
                              }}
                              className="w-full rounded-lg border border-input bg-offwhite p-2.5 text-xs"
                            />
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}

                {/* SEO */}
                <div className="grid gap-4 rounded-xl bg-offwhite p-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy-700">SEO Page Title</label>
                    <input
                      type="text"
                      value={seoTitle}
                      onChange={(e) => setSeoTitle(e.target.value)}
                      className="h-9 w-full rounded-lg border border-input bg-white px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy-700">SEO Description</label>
                    <input
                      type="text"
                      value={seoDesc}
                      onChange={(e) => setSeoDesc(e.target.value)}
                      className="h-9 w-full rounded-lg border border-input bg-white px-3 text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-navy-100 pt-4">
                  <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-navy-700">
                    <input
                      type="checkbox"
                      checked={isPublished}
                      onChange={(e) => setIsPublished(e.target.checked)}
                      className="h-4 w-4 rounded"
                    />
                    Show on Website
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {selected.has_unpublished_changes && (
                      <button
                        type="button"
                        onClick={handleDiscardDraft}
                        disabled={saving}
                        className="inline-flex items-center gap-1 rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-700"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Discard Draft
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleSave('draft')}
                      disabled={saving}
                      className="inline-flex items-center gap-1 rounded-full border border-navy-200 px-4 py-2 text-xs font-semibold text-navy-700 hover:bg-navy-50"
                    >
                      <Save className="h-3.5 w-3.5" /> Save Draft
                    </button>
                    <RectangleButtons
                      variant="launch-button"
                      mode="dark"
                      tone="navy"
                      size="sm"
                      type="button"
                      onClick={() => handleSave('publish')}
                      disabled={saving}
                      leadingIcon={<Send className="h-3.5 w-3.5" />}
                    >
                      {saving ? 'Saving…' : 'Publish Changes'}
                    </RectangleButtons>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
