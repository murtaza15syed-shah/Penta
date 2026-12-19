'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldCheck,
  Lock,
  AlertCircle,
  Wrench,
  Database,
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { Logo } from '@/components/public/logo';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

interface AuthStatus {
  dbConfigured: boolean;
  tablesReady: boolean;
  hasAdmin: boolean;
  authenticated: boolean;
  requiresSetupCode: boolean;
  projectRef?: string;
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [status, setStatus] = useState<AuthStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [setupCode, setSetupCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Migration helper state
  const [copyingSql, setCopyingSql] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  async function checkStatus() {
    setLoading(true);
    setError('');
    try {
      const r = await fetch('/api/admin/auth/status');
      const data = (await r.json()) as AuthStatus;
      setStatus(data);
      if (data.authenticated) {
        router.replace('/admin');
      }
    } catch {
      setError('Could not check administrator status.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    checkStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  async function handleCopySetupSql() {
    setCopyingSql(true);
    setError('');
    try {
      const res = await fetch('/api/admin/auth/setup-sql');
      const data = (await res.json()) as { sql?: string; error?: string };
      if (!res.ok || !data.sql) {
        setError(data.error || 'Could not load setup SQL.');
        return;
      }
      await navigator.clipboard.writeText(data.sql);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 3000);
    } catch {
      setError('Could not copy SQL to clipboard. You can open supabase/migrations/ directly.');
    } finally {
      setCopyingSql(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const isSetup = status && !status.hasAdmin;
    const endpoint = isSetup ? '/api/admin/auth/setup' : '/api/admin/auth/login';
    const payload = isSetup
      ? { full_name: fullName, email, password, setup_code: setupCode }
      : { email, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Sign in failed.');
        return;
      }
      router.replace('/admin');
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const sqlEditorUrl = status?.projectRef
    ? `https://supabase.com/dashboard/project/${status.projectRef}/sql/new`
    : 'https://supabase.com/dashboard';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-offwhite px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-navy-100 bg-white p-8 shadow-lg">
        <div className="flex justify-center">
          <Link href="/">
            <Logo />
          </Link>
        </div>

        {loading ? (
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Checking administrator access…
          </p>
        ) : !status?.dbConfigured ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-2 text-navy-700">
              <Wrench className="h-5 w-5 text-gold-600" />
              <h1 className="text-xl font-semibold">Connect Supabase to Activate Admin</h1>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              The Admin Dashboard saves all changes securely in Supabase PostgreSQL. Add the
              following environment variables to your{' '}
              <code className="rounded bg-offwhite px-1.5 py-0.5 text-xs">.env.local</code> file
              and restart the server:
            </p>
            <ul className="space-y-1.5 rounded-xl bg-navy-800 p-4 font-mono text-xs text-navy-100">
              <li>NEXT_PUBLIC_SUPABASE_URL</li>
              <li>NEXT_PUBLIC_SUPABASE_ANON_KEY</li>
              <li>SUPABASE_SERVICE_ROLE_KEY</li>
              <li>SESSION_SECRET</li>
            </ul>
            <Link
              href="/"
              className="block rounded-full border border-navy-200 py-2.5 text-center text-sm font-semibold text-navy-700 hover:bg-navy-50"
            >
              Return to Public Website
            </Link>
          </div>
        ) : !status.tablesReady ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-2 text-navy-700">
              <Database className="h-5 w-5 text-gold-600" />
              <h1 className="text-xl font-semibold">Initialize Database Tables</h1>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Supabase is connected, but the PENTA database tables (including{' '}
              <code className="rounded bg-offwhite px-1 text-xs">admin_users</code>) have not been
              created in your project yet.
            </p>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <ol className="space-y-2 rounded-xl bg-offwhite p-4 text-xs leading-relaxed text-charcoal">
              <li>
                <strong>1.</strong> Click <strong>Copy Complete Setup SQL</strong> below.
              </li>
              <li>
                <strong>2.</strong> Open your Supabase SQL Editor, paste the SQL, and click{' '}
                <strong>Run</strong>.
              </li>
              <li>
                <strong>3.</strong> Return here and click <strong>Re-check Database</strong> to
                create your first administrator account.
              </li>
            </ol>

            <div className="space-y-2.5 pt-1">
              <RectangleButtons
                variant="launch-button"
                mode="dark"
                tone="navy"
                size="md"
                fullWidth
                type="button"
                onClick={handleCopySetupSql}
                disabled={copyingSql}
                leadingIcon={
                  copiedSql ? (
                    <Check className="h-4 w-4 text-gold-400" />
                  ) : (
                    <Copy className="h-4 w-4 text-gold-400" />
                  )
                }
              >
                {copiedSql
                  ? 'Copied All 5 Migrations to Clipboard!'
                  : copyingSql
                    ? 'Preparing SQL…'
                    : 'Copy Complete Setup SQL'}
              </RectangleButtons>

              <RectangleButtons
                variant="launch-button"
                mode="dark"
                hue={0}
                saturation={1}
                brightness={1}
                size="md"
                fullWidth
                href={sqlEditorUrl}
                external
              >
                Open Supabase SQL Editor
              </RectangleButtons>

              <button
                type="button"
                onClick={checkStatus}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-navy-200 py-2.5 text-sm font-semibold text-navy-700 transition hover:bg-navy-50"
              >
                <RefreshCw className="h-4 w-4" />
                Re-check Database
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-6 text-center">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-navy-50 text-navy-700">
                {status.hasAdmin ? (
                  <Lock className="h-5 w-5" />
                ) : (
                  <ShieldCheck className="h-5 w-5 text-gold-600" />
                )}
              </span>
              <h1 className="mt-3 text-2xl font-semibold text-navy-700">
                {status.hasAdmin ? 'Administrator Sign In' : 'Create First Administrator'}
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {status.hasAdmin
                  ? 'Sign in to manage PENTA website pages, content, media and settings.'
                  : 'One-time setup: create the primary administrator account. Once created, public setup is permanently locked.'}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {!status.hasAdmin && (
                <div>
                  <label
                    htmlFor="admin-name"
                    className="mb-1.5 block text-xs font-semibold text-navy-700"
                  >
                    Your Full Name
                  </label>
                  <input
                    id="admin-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. PENTA Administrator"
                    className="h-11 w-full rounded-lg border border-input bg-offwhite px-3.5 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block text-xs font-semibold text-navy-700"
                >
                  Email Address
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@pentaconsultants.com"
                  className="h-11 w-full rounded-lg border border-input bg-offwhite px-3.5 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs font-semibold text-navy-700"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  minLength={status.hasAdmin ? 8 : 10}
                  autoComplete={status.hasAdmin ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={status.hasAdmin ? 'Enter your password' : 'At least 10 characters'}
                  className="h-11 w-full rounded-lg border border-input bg-offwhite px-3.5 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
                />
              </div>

              {!status.hasAdmin && status.requiresSetupCode && (
                <div>
                  <label
                    htmlFor="setup-code"
                    className="mb-1.5 block text-xs font-semibold text-navy-700"
                  >
                    Initial Setup Code
                  </label>
                  <input
                    id="setup-code"
                    type="password"
                    required
                    value={setupCode}
                    onChange={(e) => setSetupCode(e.target.value)}
                    placeholder="Enter ADMIN_SETUP_CODE from server"
                    className="h-11 w-full rounded-lg border border-input bg-offwhite px-3.5 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              <RectangleButtons
                variant="launch-button"
                mode="dark"
                tone="navy"
                size="md"
                fullWidth
                type="submit"
                disabled={submitting}
              >
                {submitting
                  ? 'Please wait…'
                  : status.hasAdmin
                    ? 'Sign In to Dashboard'
                    : 'Create Administrator & Sign In'}
              </RectangleButtons>
            </form>

            <div className="mt-6 text-center">
              <Link
                href="/"
                className="text-xs font-medium text-muted-foreground hover:text-navy-700"
              >
                ← Back to PENTA Website
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
