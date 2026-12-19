'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import {
  Globe2,
  Building2,
  BookOpen,
  Award,
  Briefcase,
  FileText,
  Paintbrush,
  Megaphone,
  Settings,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Inbox,
} from 'lucide-react';
import type { ContentVersion } from '@/lib/types';

interface OverviewData {
  counts: {
    destinations: number;
    universities: number;
    courses: number;
    scholarships: number;
    services: number;
    publishedPages: number;
    publishedTestimonials: number;
    mediaAssets: number;
    newEnquiries: number;
    unpublishedHomepageSections: number;
  };
  status: {
    databaseConnected: boolean;
    whatsappConfigured: boolean;
    tickerEnabled: boolean;
    aiConfigured: boolean;
    companyName: string;
    lastSettingsUpdate: string | null;
  };
  recentChanges: ContentVersion[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/overview')
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setData(d);
      })
      .catch(() => setError('Could not load dashboard summary.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-16 text-center text-sm text-muted-foreground">
        Loading your website overview…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        {error || 'Could not load dashboard overview.'}
      </div>
    );
  }

  const statCards = [
    { label: 'Destinations', value: data.counts.destinations, href: '/admin/destinations', icon: Globe2 },
    { label: 'Universities', value: data.counts.universities, href: '/admin/universities', icon: Building2 },
    { label: 'Courses', value: data.counts.courses, href: '/admin/courses', icon: BookOpen },
    { label: 'Scholarships', value: data.counts.scholarships, href: '/admin/scholarships', icon: Award },
    { label: 'Services', value: data.counts.services, href: '/admin/services', icon: Briefcase },
    { label: 'Published Pages', value: data.counts.publishedPages, href: '/admin/pages', icon: FileText },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-navy-700">Website Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage {data.status.companyName} in plain English — no coding required.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <RectangleButtons
            variant="launch-button"
            mode="dark"
            tone="navy"
            size="md"
            href="/admin/editor"
            leadingIcon={<Paintbrush className="h-4 w-4" />}
          >
            Edit Website
          </RectangleButtons>
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-2 rounded-full border border-navy-200 bg-white px-5 py-2.5 text-sm font-semibold text-navy-700 transition hover:bg-navy-50"
          >
            <Settings className="h-4 w-4" />
            Website Settings
          </Link>
        </div>
      </div>

      {/* Live Database Counts */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {statCards.map((card) => {
          const IconCmp = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-gold-400 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">{card.label}</span>
                <IconCmp className="h-4 w-4 text-gold-600" />
              </div>
              <p className="mt-3 text-3xl font-semibold text-navy-700">{card.value}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Website Status & Quick Actions */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-navy-700">Website Status</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-center justify-between rounded-xl bg-offwhite px-4 py-3">
                <span className="font-medium text-charcoal">Database Connection</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" /> Connected
                </span>
              </li>
              <li className="flex items-center justify-between rounded-xl bg-offwhite px-4 py-3">
                <span className="font-medium text-charcoal">WhatsApp Consultation</span>
                {data.status.whatsappConfigured ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> Active
                  </span>
                ) : (
                  <Link
                    href="/admin/settings"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline"
                  >
                    <AlertTriangle className="h-4 w-4" /> Add WhatsApp Number
                  </Link>
                )}
              </li>
              <li className="flex items-center justify-between rounded-xl bg-offwhite px-4 py-3">
                <span className="font-medium text-charcoal">Announcement Bar</span>
                <Link
                  href="/admin/ticker"
                  className={`text-xs font-semibold ${
                    data.status.tickerEnabled ? 'text-emerald-700' : 'text-muted-foreground'
                  }`}
                >
                  {data.status.tickerEnabled ? 'ON (Visible)' : 'OFF (Hidden)'}
                </Link>
              </li>
              <li className="flex items-center justify-between rounded-xl bg-offwhite px-4 py-3">
                <span className="font-medium text-charcoal">AI Writing / Speaking / Chat</span>
                {data.status.aiConfigured ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> Ready
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-amber-700">
                    Needs OPENAI_API_KEY
                  </span>
                )}
              </li>
              <li className="flex items-center justify-between rounded-xl bg-offwhite px-4 py-3">
                <span className="font-medium text-charcoal">New Student Enquiries</span>
                <Link
                  href="/admin/enquiries"
                  className="inline-flex items-center gap-1 rounded-full bg-navy-700 px-2.5 py-0.5 text-xs font-semibold text-white"
                >
                  <Inbox className="h-3 w-3" /> {data.counts.newEnquiries}
                </Link>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-navy-700">Quick Actions</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link
                href="/admin/editor"
                className="flex items-center gap-2 rounded-xl border border-navy-100 p-3.5 text-xs font-semibold text-navy-700 transition hover:border-gold-400 hover:bg-offwhite"
              >
                <Paintbrush className="h-4 w-4 text-gold-600" />
                Edit Homepage
              </Link>
              <Link
                href="/admin/ticker"
                className="flex items-center gap-2 rounded-xl border border-navy-100 p-3.5 text-xs font-semibold text-navy-700 transition hover:border-gold-400 hover:bg-offwhite"
              >
                <Megaphone className="h-4 w-4 text-gold-600" />
                Announcement Bar
              </Link>
              <Link
                href="/admin/media"
                className="flex items-center gap-2 rounded-xl border border-navy-100 p-3.5 text-xs font-semibold text-navy-700 transition hover:border-gold-400 hover:bg-offwhite"
              >
                <ImageIcon className="h-4 w-4 text-gold-600" />
                Upload Images ({data.counts.mediaAssets})
              </Link>
              <Link
                href="/admin/universities"
                className="flex items-center gap-2 rounded-xl border border-navy-100 p-3.5 text-xs font-semibold text-navy-700 transition hover:border-gold-400 hover:bg-offwhite"
              >
                <Building2 className="h-4 w-4 text-gold-600" />
                Add University
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Content Changes */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-navy-700">Recent Changes</h2>
              <Link
                href="/admin/history"
                className="text-xs font-semibold text-navy-700 hover:text-gold-600"
              >
                View Full History →
              </Link>
            </div>

            {data.recentChanges.length === 0 ? (
              <p className="mt-6 rounded-xl border border-dashed border-navy-200 p-8 text-center text-sm text-muted-foreground">
                No changes recorded yet. Whenever you edit pages, sections or settings, a version
                snapshot will appear here so you can review or restore it anytime.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-navy-50">
                {data.recentChanges.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-navy-700">
                        {item.entity_label || item.entity_type}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.action} • by {item.changed_by_name || 'Admin'}
                      </p>
                    </div>
                    <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(item.created_at).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
