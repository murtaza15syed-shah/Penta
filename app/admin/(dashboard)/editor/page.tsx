'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  Plus,
  Eye,
  EyeOff,
  Save,
  Send,
  RotateCcw,
  Monitor,
  Tablet,
  Smartphone,
  GripVertical,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import type { HomepageSection } from '@/lib/types';
import { MediaPickerModal } from '@/components/admin/media-picker-modal';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { TransparentSelect } from '@/components/ui/transparent-select';

const ICON_OPTIONS = [
  'compass',
  'building-2',
  'book-open',
  'file-text',
  'stamp',
  'heart-handshake',
  'award',
  'plane',
  'headphones',
  'mic',
  'bot',
  'laptop',
  'briefcase',
  'cog',
  'users',
  'library',
];

const BLOCK_TEMPLATES = [
  {
    type: 'rich_text',
    label: 'Text & Image Section',
    description: 'Heading, paragraph, optional photo and action button.',
    defaultTitle: 'New Information Section',
    defaultContent: {
      heading: 'Section Heading',
      subtext: 'Short introduction sentence.',
      body: 'Add your detailed paragraph text here. Keep it clear and helpful for students and parents.',
      image_url: '',
      button_label: 'Learn More',
      button_link: '/contact',
    },
  },
  {
    type: 'feature_grid',
    label: 'Feature Cards Grid',
    description: '3-column icon cards highlighting key strengths or topics.',
    defaultTitle: 'Highlights Grid',
    defaultContent: {
      heading: 'Key Highlights',
      subtext: 'What makes this stand out.',
      items: [
        { icon: 'compass', title: 'First Highlight', description: 'Short explanation.' },
        { icon: 'award', title: 'Second Highlight', description: 'Short explanation.' },
        { icon: 'heart-handshake', title: 'Third Highlight', description: 'Short explanation.' },
      ],
    },
  },
  {
    type: 'cta_banner',
    label: 'Call-to-Action Banner',
    description: 'Navy banner encouraging students to chat on WhatsApp or visit a page.',
    defaultTitle: 'Call To Action Banner',
    defaultContent: {
      heading: 'Need Personal Study Abroad Advice?',
      subtext: 'Speak directly with a PENTA consultant about your options.',
      button_label: 'Chat With Our Consultants',
      button_link: 'whatsapp',
    },
  },
  {
    type: 'faq_block',
    label: 'FAQ Block',
    description: 'Frequently asked questions and clear answers.',
    defaultTitle: 'Common Questions',
    defaultContent: {
      heading: 'Frequently Asked Questions',
      subtext: 'Clear answers for students and parents.',
      faqs: [
        {
          q: 'How do I start my study-abroad application with PENTA?',
          a: 'Reach out via WhatsApp or our Contact page to schedule an honest initial counselling chat.',
        },
      ],
    },
  },
];

function effectiveSection(s: HomepageSection) {
  return {
    title: s.draft_title ?? s.title,
    content: (s.draft_content ?? s.content ?? {}) as Record<string, unknown>,
    is_visible: s.draft_is_visible ?? s.is_visible,
    sort_order: s.draft_sort_order ?? s.sort_order,
    background_tone: s.background_tone || 'auto',
  };
}

export default function WebsiteEditorPage() {
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Selected section edit buffer
  const [editTitle, setEditTitle] = useState('');
  const [editVisible, setEditVisible] = useState(true);
  const [editTone, setEditTone] = useState<'auto' | 'white' | 'light' | 'navy'>('auto');
  const [editContent, setEditContent] = useState<Record<string, unknown>>({});

  // UI toggles
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [mediaTargetKey, setMediaTargetKey] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewNonce, setPreviewNonce] = useState(1);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const sortedSections = useMemo(
    () =>
      [...sections].sort(
        (a, b) => (a.draft_sort_order ?? a.sort_order) - (b.draft_sort_order ?? b.sort_order)
      ),
    [sections]
  );

  const selectedSection = useMemo(
    () => sortedSections.find((s) => s.id === selectedId) ?? null,
    [sortedSections, selectedId]
  );

  const hasAnyDraft = useMemo(
    () => sections.some((s) => s.has_unpublished_changes),
    [sections]
  );

  async function loadSections(keepSelection = true) {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/homepage-sections');
      const data = (await res.json()) as { sections?: HomepageSection[]; error?: string };
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not load website sections.' });
        return;
      }
      const list = data.sections ?? [];
      setSections(list);
      if (!keepSelection || !selectedId) {
        const first = [...list].sort(
          (a, b) => (a.draft_sort_order ?? a.sort_order) - (b.draft_sort_order ?? b.sort_order)
        )[0];
        if (first) selectSection(first);
      } else {
        const match = list.find((s) => s.id === selectedId);
        if (match) selectSection(match);
      }
    } catch {
      setNotice({ type: 'err', text: 'Network error while loading sections.' });
    } finally {
      setLoading(false);
    }
  }

  function selectSection(s: HomepageSection) {
    setSelectedId(s.id);
    const eff = effectiveSection(s);
    setEditTitle(eff.title);
    setEditVisible(eff.is_visible);
    setEditTone(eff.background_tone);
    setEditContent(JSON.parse(JSON.stringify(eff.content)));
  }

  useEffect(() => {
    loadSections(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateField(key: string, value: unknown) {
    setEditContent((prev) => ({ ...prev, [key]: value }));
  }

  async function saveSelected(mode: 'draft' | 'publish') {
    if (!selectedSection) return;
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/homepage-sections/${selectedSection.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle,
          is_visible: editVisible,
          background_tone: editTone,
          content: editContent,
          mode,
        }),
      });
      const data = (await res.json()) as { section?: HomepageSection; error?: string };
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not save changes.' });
        return;
      }
      if (data.section) {
        setSections((prev) => prev.map((s) => (s.id === data.section!.id ? data.section! : s)));
        selectSection(data.section);
      }
      setPreviewNonce((n) => n + 1);
      setNotice({
        type: 'ok',
        text:
          mode === 'publish'
            ? 'Changes published to your live website.'
            : 'Saved as draft. Preview your changes and click Publish when ready.',
      });
    } catch {
      setNotice({ type: 'err', text: 'Network error while saving section.' });
    } finally {
      setSaving(false);
    }
  }

  async function toggleQuickVisibility(s: HomepageSection) {
    const eff = effectiveSection(s);
    const nextVis = !eff.is_visible;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/homepage-sections/${s.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: eff.title,
          content: eff.content,
          background_tone: eff.background_tone,
          is_visible: nextVis,
          mode: 'draft',
        }),
      });
      const data = (await res.json()) as { section?: HomepageSection };
      if (res.ok && data.section) {
        setSections((prev) => prev.map((x) => (x.id === s.id ? data.section! : x)));
        if (s.id === selectedId) setEditVisible(nextVis);
        setPreviewNonce((n) => n + 1);
      }
    } finally {
      setSaving(false);
    }
  }

  async function commitOrder(newList: HomepageSection[]) {
    const order = newList.map((s, idx) => ({ id: s.id, sort_order: idx + 1 }));
    // Optimistically update UI
    setSections((prev) =>
      prev.map((s) => {
        const found = order.find((o) => o.id === s.id);
        return found
          ? { ...s, draft_sort_order: found.sort_order, has_unpublished_changes: true }
          : s;
      })
    );
    await fetch('/api/admin/homepage-sections', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reorder', order }),
    });
    setPreviewNonce((n) => n + 1);
  }

  async function moveSection(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= sortedSections.length) return;
    const copy = [...sortedSections];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    await commitOrder(copy);
  }

  async function handleDrop(targetId: string) {
    if (!draggedId || draggedId === targetId) return;
    const fromIdx = sortedSections.findIndex((s) => s.id === draggedId);
    const toIdx = sortedSections.findIndex((s) => s.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const copy = [...sortedSections];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    setDraggedId(null);
    await commitOrder(copy);
  }

  async function handleAddTemplate(tpl: (typeof BLOCK_TEMPLATES)[number]) {
    setShowAddMenu(false);
    setSaving(true);
    try {
      const res = await fetch('/api/admin/homepage-sections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section_key: tpl.type,
          section_type: tpl.type,
          title: tpl.defaultTitle,
          content: tpl.defaultContent,
          is_visible: true,
          mode: 'draft',
        }),
      });
      const data = (await res.json()) as { section?: HomepageSection; error?: string };
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not add section.' });
        return;
      }
      if (data.section) {
        setSections((prev) => [...prev, data.section!]);
        selectSection(data.section);
        setPreviewNonce((n) => n + 1);
        setNotice({ type: 'ok', text: 'New section added as draft. Edit it below and Publish when ready.' });
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDuplicate(s: HomepageSection) {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/homepage-sections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ duplicate_from_id: s.id }),
      });
      const data = (await res.json()) as { section?: HomepageSection; error?: string };
      if (res.ok && data.section) {
        setSections((prev) => [...prev, data.section!]);
        selectSection(data.section);
        setPreviewNonce((n) => n + 1);
        setNotice({ type: 'ok', text: 'Section duplicated as a draft.' });
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(s: HomepageSection) {
    if (
      !window.confirm(
        `Delete "${effectiveSection(s).title}"? You can also hide a section instead of deleting it. A backup snapshot will still be kept in Change History.`
      )
    ) {
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/homepage-sections/${s.id}`, { method: 'DELETE' });
      if (res.ok) {
        const remaining = sections.filter((x) => x.id !== s.id);
        setSections(remaining);
        if (selectedId === s.id && remaining[0]) selectSection(remaining[0]);
        setPreviewNonce((n) => n + 1);
        setNotice({ type: 'ok', text: 'Section deleted.' });
      }
    } finally {
      setSaving(false);
    }
  }

  async function handlePublishAll() {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/homepage-sections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'publish_all' }),
      });
      const data = (await res.json()) as { sections?: HomepageSection[]; error?: string };
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not publish changes.' });
        return;
      }
      if (data.sections) {
        setSections(data.sections);
        const match = data.sections.find((x) => x.id === selectedId);
        if (match) selectSection(match);
      }
      setPreviewNonce((n) => n + 1);
      setNotice({ type: 'ok', text: 'All homepage changes are now live on the website!' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDiscardAll() {
    if (!window.confirm('Discard all unpublished homepage drafts and return to the live version?')) {
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/homepage-sections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'discard_all' }),
      });
      const data = (await res.json()) as { sections?: HomepageSection[] };
      if (res.ok && data.sections) {
        setSections(data.sections);
        const match = data.sections.find((x) => x.id === selectedId);
        if (match) selectSection(match);
        setPreviewNonce((n) => n + 1);
        setNotice({ type: 'ok', text: 'Unpublished drafts discarded.' });
      }
    } finally {
      setSaving(false);
    }
  }

  const previewWidths = {
    desktop: 'w-full',
    tablet: 'mx-auto w-[768px] max-w-full',
    mobile: 'mx-auto w-[390px] max-w-full',
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-navy-700">Edit Website — Homepage</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Reorder, show/hide, add or edit homepage sections. Preview on desktop, tablet or mobile
            before publishing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
              showPreview
                ? 'border-navy-700 bg-navy-700 text-white'
                : 'border-navy-200 bg-white text-navy-700 hover:bg-navy-50'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            {showPreview ? 'Hide Preview' : 'Preview Website'}
          </button>

          {hasAnyDraft && (
            <button
              type="button"
              onClick={handleDiscardAll}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Discard Drafts
            </button>
          )}

          <RectangleButtons
            variant="launch-button"
            mode="dark"
            hue={0}
            saturation={1}
            brightness={1}
            size="sm"
            type="button"
            onClick={handlePublishAll}
            disabled={saving}
            leadingIcon={<Send className="h-3.5 w-3.5" />}
          >
            {hasAnyDraft ? 'Publish All Drafts' : 'Publish Website'}
          </RectangleButtons>
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            notice.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {notice.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Live Preview Panel */}
      {showPreview && (
        <div className="rounded-2xl border border-navy-200 bg-white p-4 shadow-md">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-navy-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-navy-700">Live Draft Preview</span>
              <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[11px] font-semibold text-gold-800">
                Includes unpublished drafts
              </span>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-offwhite p-1">
              {(
                [
                  { id: 'desktop', label: 'Desktop', icon: Monitor },
                  { id: 'tablet', label: 'Tablet', icon: Tablet },
                  { id: 'mobile', label: 'Mobile', icon: Smartphone },
                ] as const
              ).map((d) => {
                const IconCmp = d.icon;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setPreviewDevice(d.id)}
                    className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold transition ${
                      previewDevice === d.id
                        ? 'bg-navy-700 text-white'
                        : 'text-charcoal hover:bg-white'
                    }`}
                  >
                    <IconCmp className="h-3.5 w-3.5" />
                    {d.label}
                  </button>
                );
              })}
            </div>
            <a
              href="/?preview=draft"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:text-gold-600"
            >
              Open in New Tab <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="overflow-x-auto rounded-xl bg-navy-900/5 p-3">
            <iframe
              key={previewNonce}
              src={`/?preview=draft&v=${previewNonce}`}
              title="Homepage Live Preview"
              className={`h-[640px] rounded-xl border border-navy-200 bg-white shadow-inner transition-all ${previewWidths[previewDevice]}`}
            />
          </div>
        </div>
      )}

      {loading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">Loading homepage sections…</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Section List with Drag & Drop + Controls */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-navy-700">Homepage Sections</h2>
                  <p className="text-xs text-muted-foreground">
                    Drag sections or use arrows to change order.
                  </p>
                </div>
                <RectangleButtons
                  variant="launch-button"
                  mode="dark"
                  tone="navy"
                  size="xs"
                  type="button"
                  onClick={() => setShowAddMenu((v) => !v)}
                  leadingIcon={<Plus className="h-3.5 w-3.5" />}
                >
                  Add Section
                </RectangleButtons>
              </div>

              {showAddMenu && (
                <div className="mb-4 space-y-2 rounded-2xl border border-white/70 bg-white/55 p-3 shadow-[0_18px_45px_rgba(18,52,90,0.16)] ring-1 ring-navy-900/10 backdrop-blur-xl">
                  <p className="text-xs font-semibold text-navy-800">Choose a Ready-Made Block:</p>
                  {BLOCK_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.type}
                      type="button"
                      onClick={() => handleAddTemplate(tpl)}
                      className="penta-select-option block w-full rounded-xl border border-navy-200/50 bg-white/55 p-2.5 text-left backdrop-blur-md transition hover:border-gold-500 hover:bg-white/80"
                    >
                      <p className="text-xs font-semibold text-navy-700">{tpl.label}</p>
                      <p className="text-[11px] text-muted-foreground">{tpl.description}</p>
                    </button>
                  ))}
                </div>
              )}

              <ul className="space-y-2">
                {sortedSections.map((s, idx) => {
                  const eff = effectiveSection(s);
                  const active = s.id === selectedId;
                  return (
                    <li
                      key={s.id}
                      draggable
                      onDragStart={() => setDraggedId(s.id)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDrop(s.id)}
                      className={`rounded-xl border p-3 transition ${
                        active
                          ? 'border-gold-500 bg-gold-50/50 shadow-sm'
                          : 'border-navy-100 bg-white hover:border-navy-200'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <GripVertical
                          className="h-4 w-4 shrink-0 cursor-grab text-navy-300"
                          aria-hidden="true"
                        />
                        <button
                          type="button"
                          onClick={() => selectSection(s)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-sm font-semibold text-navy-700">
                              {eff.title}
                            </span>
                            {s.has_unpublished_changes && (
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                                Draft
                              </span>
                            )}
                            {!eff.is_visible && (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                Hidden
                              </span>
                            )}
                          </div>
                        </button>

                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => toggleQuickVisibility(s)}
                            title={eff.is_visible ? 'Hide from Website' : 'Show on Website'}
                            className="rounded p-1.5 text-navy-600 hover:bg-offwhite"
                          >
                            {eff.is_visible ? (
                              <Eye className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSection(idx, -1)}
                            disabled={idx === 0}
                            title="Move Up"
                            className="rounded p-1.5 text-navy-600 hover:bg-offwhite disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSection(idx, 1)}
                            disabled={idx === sortedSections.length - 1}
                            title="Move Down"
                            className="rounded p-1.5 text-navy-600 hover:bg-offwhite disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(s)}
                            title="Duplicate Section"
                            className="rounded p-1.5 text-navy-600 hover:bg-offwhite"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(s)}
                            title="Delete Section"
                            className="rounded p-1.5 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Right Column: Visual Section Editor */}
          <div className="lg:col-span-7">
            {selectedSection ? (
              <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy-100 pb-4">
                  <div>
                    <h2 className="text-xl font-semibold text-navy-700">
                      Editing: {editTitle}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Update headings, text, buttons, cards or images below.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-offwhite px-3.5 py-1.5 text-xs font-semibold text-navy-700">
                    <input
                      type="checkbox"
                      checked={editVisible}
                      onChange={(e) => setEditVisible(e.target.checked)}
                      className="h-4 w-4 rounded text-navy-700"
                    />
                    Show on Website
                  </label>
                </div>

                <div className="mt-5 space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                        Section Name (in Admin)
                      </label>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                        Section Background Style
                      </label>
                      <TransparentSelect
                        value={editTone}
                        onChange={(e) =>
                          setEditTone(e.target.value as 'auto' | 'white' | 'light' | 'navy')
                        }
                        className="h-10 w-full rounded-lg px-3 text-sm"
                      >
                        <option value="auto">Automatic (Default)</option>
                        <option value="white">Clean White</option>
                        <option value="light">Soft Off-White (#F4F7FB)</option>
                        <option value="navy">Deep PENTA Navy (#12345A)</option>
                      </TransparentSelect>
                    </div>
                  </div>

                  {/* Hero Headline vs Standard Heading */}
                  {'headline' in editContent || selectedSection.section_key === 'hero' ? (
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                        Main Headline
                      </label>
                      <input
                        type="text"
                        value={String(editContent.headline ?? '')}
                        onChange={(e) => updateField('headline', e.target.value)}
                        className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                        Section Heading
                      </label>
                      <input
                        type="text"
                        value={String(editContent.heading ?? '')}
                        onChange={(e) => updateField('heading', e.target.value)}
                        className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  )}

                  {/* Subtext */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                      Subheading / Short Description
                    </label>
                    <textarea
                      rows={2}
                      value={String(editContent.subtext ?? '')}
                      onChange={(e) => updateField('subtext', e.target.value)}
                      className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
                    />
                  </div>

                  {/* Auto-Scroll Rotation Controls for Why Choose PENTA & How It Works */}
                  {(selectedSection.section_key === 'why' ||
                    selectedSection.section_key === 'how' ||
                    selectedSection.section_type === 'why' ||
                    selectedSection.section_type === 'how') && (() => {
                    const autoScrollOn = editContent.auto_scroll_enabled !== false;
                    const rawSpd = Number(editContent.auto_scroll_speed);
                    const speedVal =
                      Number.isFinite(rawSpd) && rawSpd >= 8 && rawSpd <= 90
                        ? Math.round(rawSpd)
                        : 28;
                    return (
                      <div className="space-y-4 rounded-xl border border-navy-100 bg-offwhite p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-semibold text-navy-700">
                              Auto-Scroll Rotation Settings
                            </h3>
                            <p className="text-xs text-muted-foreground">
                              Control continuous card scrolling and how fast cards rotate on the homepage.
                            </p>
                          </div>
                          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-navy-700">
                            <input
                              type="checkbox"
                              checked={autoScrollOn}
                              onChange={(e) =>
                                updateField('auto_scroll_enabled', e.target.checked)
                              }
                              className="h-4 w-4 rounded accent-navy-700"
                            />
                            Auto-Scroll ON
                          </label>
                        </div>

                        {autoScrollOn && (
                          <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <label className="text-xs font-semibold text-navy-700">
                                Rotation Speed: <span className="text-gold-700">{speedVal} seconds</span> per full loop
                              </label>
                              <div className="flex items-center gap-1.5">
                                {[
                                  { label: 'Fast (15s)', val: 15 },
                                  { label: 'Medium (28s)', val: 28 },
                                  { label: 'Slow (45s)', val: 45 },
                                ].map((preset) => (
                                  <button
                                    key={preset.val}
                                    type="button"
                                    onClick={() => updateField('auto_scroll_speed', preset.val)}
                                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                                      speedVal === preset.val
                                        ? 'bg-navy-700 text-white'
                                        : 'border border-navy-200 bg-white text-navy-700 hover:bg-navy-50'
                                    }`}
                                  >
                                    {preset.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <input
                              type="range"
                              min={8}
                              max={90}
                              step={1}
                              value={speedVal}
                              onChange={(e) =>
                                updateField('auto_scroll_speed', Number(e.target.value))
                              }
                              className="w-full accent-navy-700"
                            />
                            <div className="flex justify-between text-[11px] text-muted-foreground">
                              <span>Faster (8s)</span>
                              <span>Slower (90s)</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Body paragraph for rich text custom sections */}
                  {('body' in editContent || selectedSection.section_type === 'rich_text') && (
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                        Paragraph Text
                      </label>
                      <textarea
                        rows={5}
                        value={String(editContent.body ?? '')}
                        onChange={(e) => updateField('body', e.target.value)}
                        className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  )}

                  {/* Image URL + Media Picker */}
                  {('image_url' in editContent ||
                    selectedSection.section_key === 'hero' ||
                    selectedSection.section_type === 'rich_text') && (
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                        Section / Background Image
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={String(editContent.image_url ?? '')}
                          onChange={(e) => updateField('image_url', e.target.value)}
                          placeholder="Paste image URL or choose from Media Library"
                          className="h-10 flex-1 rounded-lg border border-input bg-offwhite px-3 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setMediaTargetKey('image_url')}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-navy-200 bg-white px-3.5 text-xs font-semibold text-navy-700 hover:bg-navy-50"
                        >
                          <ImageIcon className="h-4 w-4 text-gold-600" />
                          Choose Image
                        </button>
                      </div>
                      {typeof editContent.image_url === 'string' && editContent.image_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={editContent.image_url}
                          alt="Section preview"
                          className="mt-2 h-32 w-full rounded-xl border border-navy-100 object-cover"
                        />
                      )}
                    </div>
                  )}

                  {/* Hero Overlay Opacity */}
                  {selectedSection.section_key === 'hero' && (
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                        Background Dark Overlay ({Number(editContent.overlay_opacity ?? 60)}%)
                      </label>
                      <input
                        type="range"
                        min={20}
                        max={85}
                        value={Number(editContent.overlay_opacity ?? 60)}
                        onChange={(e) => updateField('overlay_opacity', Number(e.target.value))}
                        className="w-full accent-navy-700"
                      />
                    </div>
                  )}

                  {/* Hero Buttons */}
                  {('primary_button_label' in editContent ||
                    selectedSection.section_key === 'hero') && (
                    <div className="grid gap-4 rounded-xl bg-offwhite p-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-navy-700">
                          Primary Button Text
                        </label>
                        <input
                          type="text"
                          value={String(editContent.primary_button_label ?? '')}
                          onChange={(e) => updateField('primary_button_label', e.target.value)}
                          className="h-9 w-full rounded-lg border border-input bg-white px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-navy-700">
                          Primary Button Link (type &ldquo;whatsapp&rdquo; or /page)
                        </label>
                        <input
                          type="text"
                          value={String(editContent.primary_button_link ?? 'whatsapp')}
                          onChange={(e) => updateField('primary_button_link', e.target.value)}
                          className="h-9 w-full rounded-lg border border-input bg-white px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-navy-700">
                          Secondary Button Text
                        </label>
                        <input
                          type="text"
                          value={String(editContent.secondary_button_label ?? '')}
                          onChange={(e) => updateField('secondary_button_label', e.target.value)}
                          className="h-9 w-full rounded-lg border border-input bg-white px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-navy-700">
                          Secondary Button Link
                        </label>
                        <input
                          type="text"
                          value={String(editContent.secondary_button_link ?? '/destinations')}
                          onChange={(e) => updateField('secondary_button_link', e.target.value)}
                          className="h-9 w-full rounded-lg border border-input bg-white px-3 text-sm"
                        />
                      </div>
                    </div>
                  )}

                  {/* Single CTA / Section Link Button */}
                  {'button_label' in editContent && (
                    <div className="grid gap-4 rounded-xl bg-offwhite p-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-navy-700">
                          Button Text
                        </label>
                        <input
                          type="text"
                          value={String(editContent.button_label ?? '')}
                          onChange={(e) => updateField('button_label', e.target.value)}
                          className="h-9 w-full rounded-lg border border-input bg-white px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-navy-700">
                          Button Link (&ldquo;whatsapp&rdquo; or /path)
                        </label>
                        <input
                          type="text"
                          value={String(editContent.button_link ?? 'whatsapp')}
                          onChange={(e) => updateField('button_link', e.target.value)}
                          className="h-9 w-full rounded-lg border border-input bg-white px-3 text-sm"
                        />
                      </div>
                    </div>
                  )}

                  {'link_label' in editContent && (
                    <div className="grid gap-4 rounded-xl bg-offwhite p-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-navy-700">
                          Bottom Link Text
                        </label>
                        <input
                          type="text"
                          value={String(editContent.link_label ?? '')}
                          onChange={(e) => updateField('link_label', e.target.value)}
                          className="h-9 w-full rounded-lg border border-input bg-white px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-navy-700">
                          Bottom Link Destination
                        </label>
                        <input
                          type="text"
                          value={String(editContent.link_href ?? '')}
                          onChange={(e) => updateField('link_href', e.target.value)}
                          className="h-9 w-full rounded-lg border border-input bg-white px-3 text-sm"
                        />
                      </div>
                    </div>
                  )}

                  {'note' in editContent && (
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                        Footnote / Transparency Note
                      </label>
                      <input
                        type="text"
                        value={String(editContent.note ?? '')}
                        onChange={(e) => updateField('note', e.target.value)}
                        className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                      />
                    </div>
                  )}

                  {/* Cards / Items Editor (Why Choose PENTA, AI Corner, Feature Grid) */}
                  {Array.isArray(editContent.items) && (
                    <div className="space-y-3 rounded-xl border border-navy-100 bg-offwhite p-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-navy-700">Cards in This Section</h3>
                        <RectangleButtons
                          variant="launch-button"
                          mode="dark"
                          tone="navy"
                          size="xs"
                          type="button"
                          onClick={() => {
                            const list = [
                              ...(editContent.items as Array<Record<string, string>>),
                              { icon: 'compass', title: 'New Card', description: 'Card description.', href: '' },
                            ];
                            updateField('items', list);
                          }}
                          leadingIcon={<Plus className="h-3 w-3" />}
                        >
                          Add Card
                        </RectangleButtons>
                      </div>
                      {(editContent.items as Array<Record<string, string>>).map((item, i) => (
                        <div key={i} className="space-y-2 rounded-lg border border-navy-100 bg-white p-3">
                          <div className="flex gap-2">
                            <TransparentSelect
                              value={item.icon || 'compass'}
                              onChange={(e) => {
                                const list = [...(editContent.items as Array<Record<string, string>>)];
                                list[i] = { ...list[i], icon: e.target.value };
                                updateField('items', list);
                              }}
                              className="h-9 rounded-lg px-2.5 text-xs"
                            >
                              {ICON_OPTIONS.map((ic) => (
                                <option key={ic} value={ic}>
                                  {ic}
                                </option>
                              ))}
                            </TransparentSelect>
                            <input
                              type="text"
                              value={item.title || ''}
                              onChange={(e) => {
                                const list = [...(editContent.items as Array<Record<string, string>>)];
                                list[i] = { ...list[i], title: e.target.value };
                                updateField('items', list);
                              }}
                              placeholder="Card title"
                              className="h-9 flex-1 rounded-lg border border-input bg-offwhite px-2.5 text-sm"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const list = (editContent.items as Array<Record<string, string>>).filter(
                                  (_, idx) => idx !== i
                                );
                                updateField('items', list);
                              }}
                              className="rounded p-1.5 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            value={item.description || ''}
                            onChange={(e) => {
                              const list = [...(editContent.items as Array<Record<string, string>>)];
                              list[i] = { ...list[i], description: e.target.value };
                              updateField('items', list);
                            }}
                            placeholder="Card description"
                            className="w-full rounded-lg border border-input bg-offwhite p-2 text-xs"
                          />
                          {'href' in item && (
                            <input
                              type="text"
                              value={item.href || ''}
                              onChange={(e) => {
                                const list = [...(editContent.items as Array<Record<string, string>>)];
                                list[i] = { ...list[i], href: e.target.value };
                                updateField('items', list);
                              }}
                              placeholder="Link (e.g. /student-corner/ielts)"
                              className="h-8 w-full rounded-lg border border-input bg-offwhite px-2.5 text-xs"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Steps Editor (How It Works) */}
                  {Array.isArray(editContent.steps) && (
                    <div className="space-y-3 rounded-xl border border-navy-100 bg-offwhite p-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-navy-700">Steps</h3>
                        <RectangleButtons
                          variant="launch-button"
                          mode="dark"
                          tone="navy"
                          size="xs"
                          type="button"
                          onClick={() => {
                            const list = [
                              ...(editContent.steps as Array<{ title: string; description: string }>),
                              { title: 'New Step', description: 'Step explanation.' },
                            ];
                            updateField('steps', list);
                          }}
                          leadingIcon={<Plus className="h-3 w-3" />}
                        >
                          Add Step
                        </RectangleButtons>
                      </div>
                      {(editContent.steps as Array<{ title: string; description: string }>).map(
                        (st, i) => (
                          <div key={i} className="space-y-2 rounded-lg border border-navy-100 bg-white p-3">
                            <div className="flex items-center gap-2">
                              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-500 text-xs font-bold text-navy-900">
                                {i + 1}
                              </span>
                              <input
                                type="text"
                                value={st.title}
                                onChange={(e) => {
                                  const list = [
                                    ...(editContent.steps as Array<{ title: string; description: string }>),
                                  ];
                                  list[i] = { ...list[i], title: e.target.value };
                                  updateField('steps', list);
                                }}
                                className="h-9 flex-1 rounded-lg border border-input bg-offwhite px-2.5 text-sm"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const list = (
                                    editContent.steps as Array<{ title: string; description: string }>
                                  ).filter((_, idx) => idx !== i);
                                  updateField('steps', list);
                                }}
                                className="rounded p-1.5 text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              value={st.description}
                              onChange={(e) => {
                                const list = [
                                  ...(editContent.steps as Array<{ title: string; description: string }>),
                                ];
                                list[i] = { ...list[i], description: e.target.value };
                                updateField('steps', list);
                              }}
                              className="w-full rounded-lg border border-input bg-offwhite p-2 text-xs"
                            />
                          </div>
                        )
                      )}
                    </div>
                  )}

                  {/* FAQs Editor */}
                  {Array.isArray(editContent.faqs) && (
                    <div className="space-y-3 rounded-xl border border-navy-100 bg-offwhite p-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-navy-700">Questions &amp; Answers</h3>
                        <RectangleButtons
                          variant="launch-button"
                          mode="dark"
                          tone="navy"
                          size="xs"
                          type="button"
                          onClick={() => {
                            const list = [
                              ...(editContent.faqs as Array<{ q: string; a: string }>),
                              { q: 'New question?', a: 'Clear answer.' },
                            ];
                            updateField('faqs', list);
                          }}
                          leadingIcon={<Plus className="h-3 w-3" />}
                        >
                          Add Question
                        </RectangleButtons>
                      </div>
                      {(editContent.faqs as Array<{ q: string; a: string }>).map((fq, i) => (
                        <div key={i} className="space-y-2 rounded-lg border border-navy-100 bg-white p-3">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={fq.q}
                              onChange={(e) => {
                                const list = [...(editContent.faqs as Array<{ q: string; a: string }>)];
                                list[i] = { ...list[i], q: e.target.value };
                                updateField('faqs', list);
                              }}
                              placeholder="Question"
                              className="h-9 flex-1 rounded-lg border border-input bg-offwhite px-2.5 text-sm"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const list = (editContent.faqs as Array<{ q: string; a: string }>).filter(
                                  (_, idx) => idx !== i
                                );
                                updateField('faqs', list);
                              }}
                              className="rounded p-1.5 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            value={fq.a}
                            onChange={(e) => {
                              const list = [...(editContent.faqs as Array<{ q: string; a: string }>)];
                              list[i] = { ...list[i], a: e.target.value };
                              updateField('faqs', list);
                            }}
                            placeholder="Answer"
                            className="w-full rounded-lg border border-input bg-offwhite p-2 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Save / Publish Action Bar */}
                  <div className="flex flex-wrap items-center justify-end gap-3 border-t border-navy-100 pt-5">
                    <button
                      type="button"
                      onClick={() => saveSelected('draft')}
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 bg-white px-5 py-2.5 text-xs font-semibold text-navy-700 hover:bg-navy-50 disabled:opacity-60"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save Draft
                    </button>
                    <RectangleButtons
                      variant="launch-button"
                      mode="dark"
                      tone="navy"
                      size="sm"
                      type="button"
                      onClick={() => saveSelected('publish')}
                      disabled={saving}
                      leadingIcon={<Send className="h-3.5 w-3.5" />}
                    >
                      {saving ? 'Saving…' : 'Publish This Section'}
                    </RectangleButtons>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-12 text-center text-sm text-muted-foreground">
                Select a section on the left to start editing.
              </div>
            )}
          </div>
        </div>
      )}

      <MediaPickerModal
        open={Boolean(mediaTargetKey)}
        onClose={() => setMediaTargetKey(null)}
        onSelect={(asset) => {
          if (mediaTargetKey) updateField(mediaTargetKey, asset.url);
        }}
      />
    </div>
  );
}
