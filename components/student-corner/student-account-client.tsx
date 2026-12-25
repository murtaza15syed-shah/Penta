'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  UserCheck,
  LogOut,
  Award,
  PenTool,
  Mic,
  AlertCircle,
  Clock,
  ArrowRight,
} from 'lucide-react';
import type { MockTestAttempt, StudentUser } from '@/lib/types';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { TransparentSelect } from '@/components/ui/transparent-select';

interface AiSubmissionItem {
  id: string;
  practice_type: 'writing' | 'speaking';
  exam_type: 'IELTS' | 'PTE';
  prompt_title: string;
  word_count: number;
  estimated_score: string;
  created_at: string;
}

export function StudentAccountClient() {
  const [loading, setLoading] = useState(true);
  const [dbConfigured, setDbConfigured] = useState(true);
  const [student, setStudent] = useState<StudentUser | null>(null);
  const [attempts, setAttempts] = useState<MockTestAttempt[]>([]);
  const [aiSubmissions, setAiSubmissions] = useState<AiSubmissionItem[]>([]);

  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [targetDestination, setTargetDestination] = useState('');
  const [targetTest, setTargetTest] = useState<'IELTS' | 'PTE' | 'Both'>('IELTS');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/student/auth');
      const data = await res.json();
      setDbConfigured(Boolean(data.dbConfigured));
      setStudent(data.student ?? null);
      setAttempts(data.attempts ?? []);
      setAiSubmissions(data.aiSubmissions ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/student/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          mode === 'register'
            ? {
                action: 'register',
                full_name: fullName,
                email,
                password,
                target_destination: targetDestination,
                target_test: targetTest,
              }
            : { action: 'login', email, password }
        ),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }
      await load();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/student/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' }),
    });
    setStudent(null);
    setAttempts([]);
    setAiSubmissions([]);
  }

  if (loading) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        Loading your Student Corner profile…
      </p>
    );
  }

  if (student) {
    return (
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-navy-700 p-7 text-white shadow-lg">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
              Student Progress Dashboard
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-white">Welcome, {student.full_name}</h2>
            <p className="mt-1 text-xs text-navy-100">
              {student.email} • Target Test: {student.target_test}
              {student.target_destination ? ` • Destination: ${student.target_destination}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/30 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-navy-700">
                <Award className="h-5 w-5 text-gold-600" /> Saved Mock Test Results
              </h3>
              <Link href="/student-corner/ielts" className="text-xs font-semibold text-navy-700 hover:text-gold-600">
                Take a Test →
              </Link>
            </div>
            {attempts.length === 0 ? (
              <p className="mt-4 rounded-xl bg-offwhite p-6 text-center text-xs text-muted-foreground">
                No saved mock test attempts yet. Complete any IELTS or PTE practice test while
                signed in to track your scores here.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-navy-50">
                {attempts.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <div>
                      <p className="font-semibold text-navy-700">
                        {a.test?.title || 'Practice Test'}
                      </p>
                      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {new Date(a.completed_at).toLocaleDateString()} • {a.score}/{a.max_score} (
                        {Math.round(a.percentage)}%)
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-gold-100 px-3 py-1 text-xs font-semibold text-gold-800">
                      {a.estimated_band}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-navy-700">
                <PenTool className="h-5 w-5 text-gold-600" /> Writing &amp; Speaking Practice
              </h3>
              <Link href="/student-corner/writing" className="text-xs font-semibold text-navy-700 hover:text-gold-600">
                Practice Now →
              </Link>
            </div>
            {aiSubmissions.length === 0 ? (
              <p className="mt-4 rounded-xl bg-offwhite p-6 text-center text-xs text-muted-foreground">
                Your AI Writing and Speaking practice history will appear here once submitted.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-navy-50">
                {aiSubmissions.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <div className="flex items-center gap-2.5">
                      {item.practice_type === 'speaking' ? (
                        <Mic className="h-4 w-4 text-gold-600" />
                      ) : (
                        <PenTool className="h-4 w-4 text-gold-600" />
                      )}
                      <div>
                        <p className="font-semibold text-navy-700">{item.prompt_title}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.exam_type} {item.practice_type} • {item.word_count} words •{' '}
                          {new Date(item.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-700">
                      {item.estimated_score}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      {!dbConfigured && (
        <div className="rounded-2xl border border-gold-300 bg-gold-50 p-4 text-xs leading-relaxed text-navy-900">
          Student accounts activate once Supabase credentials are configured on the server.
          Remember, accounts are completely optional — you can take all{' '}
          <Link href="/student-corner/ielts" className="font-semibold underline">
            IELTS
          </Link>{' '}
          and{' '}
          <Link href="/student-corner/pte" className="font-semibold underline">
            PTE
          </Link>{' '}
          mock tests as a guest right now!
        </div>
      )}

      <div className="rounded-2xl border border-navy-100 bg-white p-7 shadow-sm">
        <div className="mb-5 flex rounded-full bg-offwhite p-1">
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`flex-1 rounded-full py-2 text-xs font-semibold transition ${
              mode === 'register' ? 'bg-navy-700 text-white' : 'text-charcoal'
            }`}
          >
            Create Free Account
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 rounded-full py-2 text-xs font-semibold transition ${
              mode === 'login' ? 'bg-navy-700 text-white' : 'text-charcoal'
            }`}
          >
            Sign In
          </button>
        </div>

        <div className="text-center">
          <UserCheck className="mx-auto h-8 w-8 text-gold-600" />
          <h2 className="mt-2 text-xl font-semibold text-navy-700">
            {mode === 'register' ? 'Save Your Practice Progress' : 'Welcome Back'}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Optional free student account — guest mock tests never require registration.
          </p>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-700">Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'}
              className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
            />
          </div>

          {mode === 'register' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-700">Target Test</label>
                <TransparentSelect
                  value={targetTest}
                  onChange={(e) => setTargetTest(e.target.value as 'IELTS' | 'PTE' | 'Both')}
                  className="h-10 w-full rounded-lg px-3 text-sm"
                >
                  <option value="IELTS">IELTS</option>
                  <option value="PTE">PTE</option>
                  <option value="Both">Both</option>
                </TransparentSelect>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-700">
                  Target Country
                </label>
                <input
                  type="text"
                  value={targetDestination}
                  onChange={(e) => setTargetDestination(e.target.value)}
                  placeholder="e.g. UK, Canada"
                  className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
                />
              </div>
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
              : mode === 'register'
                ? 'Create Optional Account'
                : 'Sign In'}
          </RectangleButtons>
        </form>

        <div className="mt-5 border-t border-navy-50 pt-4 text-center">
          <Link
            href="/student-corner"
            className="inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:text-gold-600"
          >
            Continue as Guest Instead <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
