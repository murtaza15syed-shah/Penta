'use client';

import { useEffect, useState } from 'react';
import { Shield, UserPlus, CheckCircle2, AlertCircle, KeyRound } from 'lucide-react';
import type { AdminUser } from '@/lib/types';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { TransparentSelect } from '@/components/ui/transparent-select';

export default function AdminTeamPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [currentId, setCurrentId] = useState('');
  const [currentRole, setCurrentRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // New staff form
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'super_admin' | 'admin' | 'editor'>('editor');
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/team');
      const data = (await res.json()) as {
        users?: AdminUser[];
        currentAdminId?: string;
        currentRole?: string;
        error?: string;
      };
      if (!res.ok) setNotice({ type: 'err', text: data.error || 'Could not load admin team.' });
      else {
        setUsers(data.users ?? []);
        setCurrentId(data.currentAdminId || '');
        setCurrentRole(data.currentRole || '');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName, email, password, role }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not add staff account.' });
        return;
      }
      setFullName('');
      setEmail('');
      setPassword('');
      setRole('editor');
      setNotice({ type: 'ok', text: 'New administrator account created.' });
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function updateUser(
    id: string,
    payload: { role?: string; is_active?: boolean; new_password?: string }
  ) {
    setNotice(null);
    const res = await fetch('/api/admin/team', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...payload }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setNotice({ type: 'err', text: data.error || 'Could not update staff member.' });
      return;
    }
    setNotice({ type: 'ok', text: 'Team member updated.' });
    await load();
  }

  function promptPasswordReset(user: AdminUser) {
    const next = window.prompt(
      `Enter a new password for ${user.full_name} (at least 10 characters):`
    );
    if (!next) return;
    if (next.length < 10) {
      setNotice({ type: 'err', text: 'Password must be at least 10 characters long.' });
      return;
    }
    updateUser(user.id, { new_password: next });
  }

  const isSuperAdmin = currentRole === 'super_admin';

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-navy-700">Admin Team &amp; Permissions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage who can sign in to the PENTA Website Manager. Public admin signup is disabled —
          only Super Admins can invite staff members.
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

      {isSuperAdmin && (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-2xl border border-navy-100 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-2 text-navy-700">
            <UserPlus className="h-5 w-5 text-gold-600" />
            <h2 className="text-lg font-semibold">Add Staff Member</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                Temporary Password (min 10 chars) *
              </label>
              <input
                type="password"
                required
                minLength={10}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-offwhite px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Role</label>
              <TransparentSelect
                value={role}
                onChange={(e) =>
                  setRole(e.target.value as 'super_admin' | 'admin' | 'editor')
                }
                className="h-10 w-full rounded-lg px-3 text-sm"
              >
                <option value="editor">Editor (Edit &amp; publish content)</option>
                <option value="admin">Admin (Content + settings + delete/restore)</option>
                <option value="super_admin">Super Admin (Full access + manage team)</option>
              </TransparentSelect>
            </div>
          </div>
          <div className="flex justify-end">
            <RectangleButtons
              variant="launch-button"
              mode="dark"
              tone="navy"
              size="sm"
              type="submit"
              disabled={saving}
            >
              {saving ? 'Adding…' : 'Create Staff Account'}
            </RectangleButtons>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-navy-100 px-6 py-4">
          <Shield className="h-5 w-5 text-gold-600" />
          <h2 className="text-base font-semibold text-navy-700">Active &amp; Inactive Administrators</h2>
        </div>
        {loading ? (
          <p className="p-8 text-center text-sm text-muted-foreground">Loading team…</p>
        ) : (
          <ul className="divide-y divide-navy-50">
            {users.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                <div>
                  <p className="text-sm font-semibold text-navy-700">
                    {u.full_name} {u.id === currentId && <span className="text-xs text-gold-700">(You)</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {u.email} • Last login:{' '}
                    {u.last_login_at ? new Date(u.last_login_at).toLocaleString() : 'Never'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {isSuperAdmin ? (
                    <>
                      <TransparentSelect
                        value={u.role}
                        onChange={(e) => updateUser(u.id, { role: e.target.value })}
                        className="h-8 rounded-full px-3 text-xs font-semibold text-navy-700"
                      >
                        <option value="editor">Editor</option>
                        <option value="admin">Admin</option>
                        <option value="super_admin">Super Admin</option>
                      </TransparentSelect>
                      <button
                        type="button"
                        onClick={() => promptPasswordReset(u)}
                        className="inline-flex items-center gap-1 rounded-full border border-navy-200 px-3 py-1 text-xs font-semibold text-navy-700 hover:bg-offwhite"
                      >
                        <KeyRound className="h-3.5 w-3.5" /> Reset Password
                      </button>
                      {u.id !== currentId && (
                        <button
                          type="button"
                          onClick={() => updateUser(u.id, { is_active: !u.is_active })}
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            u.is_active
                              ? 'border border-red-200 text-red-700 hover:bg-red-50'
                              : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {u.is_active ? 'Deactivate' : 'Reactivate'}
                        </button>
                      )}
                    </>
                  ) : (
                    <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold uppercase text-navy-700">
                      {u.role.replace('_', ' ')}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
