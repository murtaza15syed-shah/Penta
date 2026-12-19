'use client';

import { useEffect, useState } from 'react';
import { Save, Image as ImageIcon, CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';
import type { SiteSettings } from '@/lib/types';
import { DEFAULT_SETTINGS } from '@/lib/defaults';
import { MediaPickerModal } from '@/components/admin/media-picker-modal';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pickerField, setPickerField] = useState<'logo_url' | 'favicon_url' | null>(null);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setSettings({
            ...DEFAULT_SETTINGS,
            ...d.settings,
            brand_colors: {
              ...DEFAULT_SETTINGS.brand_colors!,
              ...(d.settings.brand_colors || {}),
            },
            social_links: d.settings.social_links || {},
          });
        }
      })
      .catch(() => setNotice({ type: 'err', text: 'Could not load website settings.' }))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as { settings?: SiteSettings; error?: string };
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not save settings.' });
        return;
      }
      if (data.settings) setSettings(data.settings);
      setNotice({
        type: 'ok',
        text: 'Website settings saved and published! All WhatsApp links and site details are updated.',
      });
    } catch {
      setNotice({ type: 'err', text: 'Network error while saving settings.' });
    } finally {
      setSaving(false);
    }
  }

  const digits = settings.whatsapp_number?.replace(/\D/g, '') || '';

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-navy-700">Website Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update PENTA&apos;s company name, WhatsApp number, office information, branding, SEO and
          AI Assistant guidance from one place.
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
          {notice.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading settings…</p>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Identity & Branding */}
          <section className="space-y-4 rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-navy-700">Company Identity &amp; Branding</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={settings.company_name}
                  onChange={(e) => setSettings((s) => ({ ...s, company_name: e.target.value }))}
                  className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy-700">Tagline</label>
                <input
                  type="text"
                  value={settings.tagline}
                  onChange={(e) => setSettings((s) => ({ ...s, tagline: e.target.value }))}
                  className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                  Custom Logo Image (leave blank to use built-in PENTA SVG logo)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={settings.logo_url || ''}
                    onChange={(e) => setSettings((s) => ({ ...s, logo_url: e.target.value }))}
                    placeholder="Optional image URL"
                    className="h-10 flex-1 rounded-lg border border-input bg-offwhite px-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setPickerField('logo_url')}
                    className="inline-flex items-center gap-1 rounded-lg border border-navy-200 px-3 text-xs font-semibold text-navy-700 hover:bg-navy-50"
                  >
                    <ImageIcon className="h-4 w-4 text-gold-600" /> Pick
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                  Favicon Image URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={settings.favicon_url || ''}
                    onChange={(e) => setSettings((s) => ({ ...s, favicon_url: e.target.value }))}
                    placeholder="Optional favicon URL"
                    className="h-10 flex-1 rounded-lg border border-input bg-offwhite px-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setPickerField('favicon_url')}
                    className="inline-flex items-center gap-1 rounded-lg border border-navy-200 px-3 text-xs font-semibold text-navy-700 hover:bg-navy-50"
                  >
                    <ImageIcon className="h-4 w-4 text-gold-600" /> Pick
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                Footer Introduction
              </label>
              <textarea
                rows={2}
                value={settings.footer_intro}
                onChange={(e) => setSettings((s) => ({ ...s, footer_intro: e.target.value }))}
                className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
              />
            </div>

            <div className="pt-2">
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-semibold text-navy-700">Brand Colours</label>
                <button
                  type="button"
                  onClick={() =>
                    setSettings((s) => ({
                      ...s,
                      brand_colors: {
                        primary: '#12345A',
                        accent: '#D9A441',
                        background: '#F4F7FB',
                        charcoal: '#202B38',
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-navy-600 hover:text-gold-600"
                >
                  <RotateCcw className="h-3 w-3" /> Reset PENTA Defaults
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(
                  [
                    ['primary', 'Deep Navy'],
                    ['accent', 'Elegant Gold'],
                    ['background', 'Off-White'],
                    ['charcoal', 'Charcoal Text'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="rounded-lg border border-navy-100 bg-offwhite p-2.5">
                    <span className="block text-[11px] font-semibold text-navy-700">{label}</span>
                    <div className="mt-1.5 flex items-center gap-2">
                      <input
                        type="color"
                        value={settings.brand_colors?.[key] || '#12345A'}
                        onChange={(e) =>
                          setSettings((s) => ({
                            ...s,
                            brand_colors: {
                              ...(s.brand_colors || DEFAULT_SETTINGS.brand_colors!),
                              [key]: e.target.value,
                            },
                          }))
                        }
                        className="h-8 w-8 cursor-pointer rounded border"
                      />
                      <span className="font-mono text-xs text-muted-foreground">
                        {settings.brand_colors?.[key]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* WhatsApp & Verified Office Contact */}
          <section className="space-y-4 rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-navy-700">
              WhatsApp &amp; Verified Contact Information
            </h2>
            <p className="text-xs text-muted-foreground">
              Changing the WhatsApp number here updates every WhatsApp button across the entire
              website automatically. Leave blank to display the Contact Us fallback.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                  Official WhatsApp Number (with country code)
                </label>
                <input
                  type="text"
                  value={settings.whatsapp_number}
                  onChange={(e) => setSettings((s) => ({ ...s, whatsapp_number: e.target.value }))}
                  placeholder="+92 300 1234567"
                  className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                />
                {digits && (
                  <p className="mt-1 text-[11px] text-emerald-700">
                    Active link preview: https://wa.me/{digits}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                  Office Phone Number
                </label>
                <input
                  type="text"
                  value={settings.contact_phone}
                  onChange={(e) => setSettings((s) => ({ ...s, contact_phone: e.target.value }))}
                  placeholder="Optional verified phone"
                  className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                  Official Contact Email
                </label>
                <input
                  type="email"
                  value={settings.contact_email}
                  onChange={(e) => setSettings((s) => ({ ...s, contact_email: e.target.value }))}
                  placeholder="info@pentaconsultants.com"
                  className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                  Business Hours
                </label>
                <input
                  type="text"
                  value={settings.business_hours}
                  onChange={(e) => setSettings((s) => ({ ...s, business_hours: e.target.value }))}
                  placeholder="e.g. Mon – Sat, 10:00 AM – 6:00 PM PKT"
                  className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                Office Address
              </label>
              <input
                type="text"
                value={settings.office_address}
                onChange={(e) => setSettings((s) => ({ ...s, office_address: e.target.value }))}
                placeholder="Verified office street address, city, Pakistan"
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>

            <div className="grid gap-4 pt-2 sm:grid-cols-2">
              {(['facebook', 'instagram', 'linkedin', 'youtube'] as const).map((net) => (
                <div key={net}>
                  <label className="mb-1 block text-xs font-semibold capitalize text-navy-700">
                    {net} URL
                  </label>
                  <input
                    type="url"
                    value={settings.social_links?.[net] || ''}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        social_links: { ...(s.social_links || {}), [net]: e.target.value },
                      }))
                    }
                    placeholder={`https://${net}.com/...`}
                    className="h-9 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* SEO & AI Assistant Instructions */}
          <section className="space-y-4 rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-navy-700">
              Search Engine (SEO) &amp; AI Assistant Guidance
            </h2>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                Default Website Title
              </label>
              <input
                type="text"
                value={settings.seo_title}
                onChange={(e) => setSettings((s) => ({ ...s, seo_title: e.target.value }))}
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                Default Search Engine Description (SEO)
              </label>
              <textarea
                rows={2}
                value={settings.seo_description}
                onChange={(e) => setSettings((s) => ({ ...s, seo_description: e.target.value }))}
                className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                Additional Instructions for the AI Study Abroad Assistant (Optional)
              </label>
              <textarea
                rows={3}
                value={settings.ai_system_prompt || ''}
                onChange={(e) => setSettings((s) => ({ ...s, ai_system_prompt: e.target.value }))}
                placeholder="e.g. Mention that our Islamabad office offers free walk-in counselling on Saturdays."
                className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm"
              />
            </div>
          </section>

          <div className="flex justify-end">
            <RectangleButtons
              variant="launch-button"
              mode="dark"
              tone="navy"
              size="md"
              type="submit"
              disabled={saving}
              leadingIcon={<Save className="h-4 w-4" />}
            >
              {saving ? 'Saving Settings…' : 'Save Website Settings'}
            </RectangleButtons>
          </div>
        </form>
      )}

      <MediaPickerModal
        open={Boolean(pickerField)}
        onClose={() => setPickerField(null)}
        onSelect={(asset) => {
          if (pickerField) {
            setSettings((s) => ({ ...s, [pickerField]: asset.url }));
          }
        }}
      />
    </div>
  );
}
