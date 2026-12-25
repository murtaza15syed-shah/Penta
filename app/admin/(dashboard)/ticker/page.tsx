'use client';

import { useEffect, useState } from 'react';
import { Megaphone, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { TickerBar } from '@/components/public/ticker-bar';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { TransparentSelect } from '@/components/ui/transparent-select';
import type { TickerConfig } from '@/lib/types';

export default function AdminTickerPage() {
  const [config, setConfig] = useState<TickerConfig>({
    is_enabled: false,
    message: '',
    background_color: '#12345A',
    text_color: '#FFFFFF',
    speed: 30,
    display_mode: 'scroll',
    scope: 'all',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/admin/ticker')
      .then((r) => r.json())
      .then((d) => {
        if (d.ticker) setConfig(d.ticker);
      })
      .catch(() => setNotice({ type: 'err', text: 'Could not load announcement bar settings.' }))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/ticker', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const data = (await res.json()) as { ticker?: TickerConfig; error?: string };
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not save announcement bar.' });
        return;
      }
      if (data.ticker) setConfig(data.ticker);
      setNotice({
        type: 'ok',
        text: config.is_enabled
          ? 'Announcement Bar published and now visible on the website.'
          : 'Announcement Bar turned OFF (your saved message is kept safely for next time).',
      });
    } catch {
      setNotice({ type: 'err', text: 'Network error while saving.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-navy-700">Announcement Bar</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Show a notice or intake alert across your website. Turning it OFF hides it cleanly without
          deleting your saved message.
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

      {/* Live Preview */}
      <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-navy-100 px-5 py-3">
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-navy-600">
            <Megaphone className="h-4 w-4 text-gold-600" />
            Live Preview
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              config.is_enabled
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {config.is_enabled ? 'ON — Visible on Website' : 'OFF — Hidden on Website'}
          </span>
        </div>
        <div className="p-4">
          {config.message ? (
            <div className="overflow-hidden rounded-lg">
              <TickerBar config={config} />
            </div>
          ) : (
            <p className="text-center text-xs text-muted-foreground">
              Type an announcement below to preview it here.
            </p>
          )}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading settings…</p>
      ) : (
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-2xl border border-navy-100 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between rounded-xl bg-offwhite p-4">
            <div>
              <p className="text-sm font-semibold text-navy-700">Show Announcement Bar on Website</p>
              <p className="text-xs text-muted-foreground">
                Switch OFF anytime to hide the bar while keeping your message saved.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={config.is_enabled}
              onClick={() => setConfig((c) => ({ ...c, is_enabled: !c.is_enabled }))}
              className={`relative inline-flex h-7 w-12 items-center rounded-full transition ${
                config.is_enabled ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                  config.is_enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy-700">
              Announcement Message
            </label>
            <textarea
              rows={3}
              value={config.message}
              onChange={(e) => setConfig((c) => ({ ...c, message: e.target.value }))}
              placeholder="e.g. Applications are now open for September 2027 intake! Chat with our consultants today."
              className="w-full rounded-lg border border-input bg-offwhite p-3 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                Background Colour
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={config.background_color}
                  onChange={(e) =>
                    setConfig((c) => ({ ...c, background_color: e.target.value }))
                  }
                  className="h-10 w-12 cursor-pointer rounded border border-input"
                />
                <input
                  type="text"
                  value={config.background_color}
                  onChange={(e) =>
                    setConfig((c) => ({ ...c, background_color: e.target.value }))
                  }
                  className="h-10 flex-1 rounded-lg border border-input bg-offwhite px-3 text-sm font-mono"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                Text Colour
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={config.text_color}
                  onChange={(e) => setConfig((c) => ({ ...c, text_color: e.target.value }))}
                  className="h-10 w-12 cursor-pointer rounded border border-input"
                />
                <input
                  type="text"
                  value={config.text_color}
                  onChange={(e) => setConfig((c) => ({ ...c, text_color: e.target.value }))}
                  className="h-10 flex-1 rounded-lg border border-input bg-offwhite px-3 text-sm font-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="text-xs font-medium text-muted-foreground">Quick PENTA styles:</span>
            <button
              type="button"
              onClick={() =>
                setConfig((c) => ({ ...c, background_color: '#12345A', text_color: '#FFFFFF' }))
              }
              className="rounded-full bg-[#12345A] px-3 py-1 text-xs font-semibold text-white"
            >
              PENTA Navy
            </button>
            <button
              type="button"
              onClick={() =>
                setConfig((c) => ({ ...c, background_color: '#D9A441', text_color: '#0E2947' }))
              }
              className="rounded-full bg-[#D9A441] px-3 py-1 text-xs font-semibold text-[#0E2947]"
            >
              Elegant Gold
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                Display Style
              </label>
              <TransparentSelect
                value={config.display_mode}
                onChange={(e) =>
                  setConfig((c) => ({
                    ...c,
                    display_mode: e.target.value as 'scroll' | 'static',
                  }))
                }
                className="h-10 w-full rounded-lg px-3 text-sm"
              >
                <option value="scroll">Scrolling Marquee</option>
                <option value="static">Static Centered Banner</option>
              </TransparentSelect>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                Where to Show It
              </label>
              <TransparentSelect
                value={config.scope}
                onChange={(e) =>
                  setConfig((c) => ({
                    ...c,
                    scope: e.target.value as 'all' | 'homepage',
                  }))
                }
                className="h-10 w-full rounded-lg px-3 text-sm"
              >
                <option value="all">All Website Pages</option>
                <option value="homepage">Homepage Only</option>
              </TransparentSelect>
            </div>
          </div>

          {config.display_mode === 'scroll' && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                Scrolling Speed ({config.speed} seconds per loop — lower is faster)
              </label>
              <input
                type="range"
                min={12}
                max={60}
                value={config.speed}
                onChange={(e) => setConfig((c) => ({ ...c, speed: Number(e.target.value) }))}
                className="w-full accent-navy-700"
              />
            </div>
          )}

          <div className="flex justify-end border-t border-navy-100 pt-5">
            <RectangleButtons
              variant="launch-button"
              mode="dark"
              tone="navy"
              size="md"
              type="submit"
              disabled={saving}
              leadingIcon={<Save className="h-4 w-4" />}
            >
              {saving ? 'Saving…' : 'Save & Publish Announcement Bar'}
            </RectangleButtons>
          </div>
        </form>
      )}
    </div>
  );
}
