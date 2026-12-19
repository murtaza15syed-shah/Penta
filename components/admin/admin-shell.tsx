'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Paintbrush,
  Megaphone,
  Globe2,
  Building2,
  BookOpen,
  Award,
  Briefcase,
  Quote,
  FileText,
  Image as ImageIcon,
  Settings,
  History,
  Inbox,
  Newspaper,
  ClipboardList,
  Shield,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { Logo } from '@/components/public/logo';
import type { AdminUser } from '@/lib/types';

const NAV_GROUPS = [
  {
    label: 'Website',
    items: [
      { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
      { href: '/admin/editor', label: 'Edit Website', icon: Paintbrush },
      { href: '/admin/ticker', label: 'Announcement Bar', icon: Megaphone },
      { href: '/admin/pages', label: 'Pages & Legal', icon: FileText },
    ],
  },
  {
    label: 'Content',
    items: [
      { href: '/admin/destinations', label: 'Destinations', icon: Globe2 },
      { href: '/admin/universities', label: 'Universities', icon: Building2 },
      { href: '/admin/courses', label: 'Courses', icon: BookOpen },
      { href: '/admin/scholarships', label: 'Scholarships', icon: Award },
      { href: '/admin/services', label: 'Services', icon: Briefcase },
      { href: '/admin/testimonials', label: 'Student Stories', icon: Quote },
      { href: '/admin/blog', label: 'Blog & Guides', icon: Newspaper },
      { href: '/admin/mock-tests', label: 'Mock Tests', icon: ClipboardList },
      { href: '/admin/enquiries', label: 'Student Enquiries', icon: Inbox },
    ],
  },
  {
    label: 'Library & Setup',
    items: [
      { href: '/admin/media', label: 'Media Library', icon: ImageIcon },
      { href: '/admin/settings', label: 'Website Settings', icon: Settings },
      { href: '/admin/team', label: 'Admin Team', icon: Shield },
      { href: '/admin/history', label: 'Change History', icon: History },
    ],
  },
];

export function AdminShell({
  admin,
  children,
}: {
  admin: AdminUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    await fetch('/api/admin/auth/logout', { method: 'POST' }).catch(() => {});
    router.replace('/admin/login');
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-800 text-white">
      <div className="flex h-16 items-center justify-between border-b border-navy-700 px-5">
        <Link href="/admin" onClick={() => setMobileOpen(false)}>
          <Logo variant="white" />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-md p-1.5 text-navy-200 hover:bg-navy-700 lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-5">
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-navy-300">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const IconCmp = item.icon;
                const active = item.exact
                  ? pathname === item.href
                  : pathname === item.href || pathname?.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                        active
                          ? 'bg-gold-500 text-navy-900 font-semibold shadow-sm'
                          : 'text-navy-100 hover:bg-navy-700 hover:text-white'
                      }`}
                    >
                      <IconCmp className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-navy-700 p-4">
        <div className="mb-3 rounded-lg bg-navy-900/60 px-3 py-2.5">
          <p className="truncate text-xs font-semibold text-white">{admin.full_name}</p>
          <p className="truncate text-[11px] text-navy-200">{admin.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={signingOut}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-navy-600 px-3 py-2 text-xs font-semibold text-navy-100 transition hover:bg-navy-700 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          {signingOut ? 'Signing Out…' : 'Sign Out'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-offwhite">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0 shadow-xl">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-navy-100 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="rounded-lg p-2 text-navy-700 hover:bg-navy-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-navy-700">
              PENTA Website Manager
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 bg-white px-4 py-1.5 text-xs font-semibold text-navy-700 transition hover:bg-navy-50"
            >
              View Live Website <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
