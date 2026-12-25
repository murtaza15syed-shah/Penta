'use client';

import { useEffect, useState } from 'react';
import { History, RotateCcw, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import type { ContentVersion } from '@/lib/types';
import { TransparentSelect } from '@/components/ui/transparent-select';

export default function AdminHistoryPage() {
  const [versions, setVersions] = useState<ContentVersion[]>([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [restoringId, setRestoringId] = useState('');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function loadVersions(entityType = filter) {
    setLoading(true);
    try {
      const url = entityType
        ? `/api/admin/versions?entity_type=${encodeURIComponent(entityType)}`
        : '/api/admin/versions';
      const res = await fetch(url);
      const data = (await res.json()) as { versions?: ContentVersion[]; error?: string };
      if (!res.ok) setNotice({ type: 'err', text: data.error || 'Could not load change history.' });
      else setVersions(data.versions ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadVersions(filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  async function handleRestore(v: ContentVersion) {
    if (
      !window.confirm(
        `Restore "${v.entity_label || v.entity_type}" back to the version saved on ${new Date(v.created_at).toLocaleString()}?`
      )
    ) {
      return;
    }
    setRestoringId(v.id);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/versions/${v.id}/restore`, { method: 'POST' });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not restore this version.' });
      } else {
        setNotice({
          type: 'ok',
          text: `Restored "${v.entity_label || v.entity_type}" successfully!`,
        });
        loadVersions(filter);
      }
    } finally {
      setRestoringId('');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-navy-700">Change History &amp; Recovery</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Every published change and update is stored automatically so you can review or restore
            previous versions safely.
          </p>
        </div>
        <TransparentSelect
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-10 rounded-lg px-3 text-sm"
        >
          <option value="">All Content Types</option>
          <option value="homepage_snapshot">Full Homepage Snapshots</option>
          <option value="homepage_section">Homepage Sections</option>
          <option value="destination">Destinations</option>
          <option value="university">Universities</option>
          <option value="course">Courses</option>
          <option value="scholarship">Scholarships</option>
          <option value="service">Services</option>
          <option value="testimonial">Student Stories</option>
          <option value="page">Pages &amp; Legal</option>
          <option value="ticker">Announcement Bar</option>
          <option value="site_settings">Website Settings</option>
        </TransparentSelect>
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
        <p className="py-12 text-center text-sm text-muted-foreground">Loading change history…</p>
      ) : versions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-12 text-center">
          <History className="mx-auto h-10 w-10 text-navy-300" />
          <p className="mt-3 text-sm font-semibold text-navy-700">No saved versions yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Saved snapshots appear here whenever you edit or publish content in the dashboard.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-sm">
          <ul className="divide-y divide-navy-50">
            {versions.map((v) => (
              <li
                key={v.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-navy-700">
                      {v.entity_type.replace('_', ' ')}
                    </span>
                    <span className="text-sm font-semibold text-navy-800">
                      {v.entity_label || v.entity_id}
                    </span>
                    <span className="rounded-full bg-gold-100 px-2 py-0.5 text-[11px] font-medium text-gold-800">
                      {v.action}
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    {new Date(v.created_at).toLocaleString()} • by {v.changed_by_name || 'Admin'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRestore(v)}
                  disabled={restoringId === v.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 bg-white px-4 py-1.5 text-xs font-semibold text-navy-700 transition hover:bg-navy-50 disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {restoringId === v.id ? 'Restoring…' : 'Restore Version'}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
