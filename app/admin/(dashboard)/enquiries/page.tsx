'use client';

import { useEffect, useState } from 'react';
import { Inbox, Mail, Phone, Globe2, Trash2, Clock } from 'lucide-react';
import type { ContactEnquiry } from '@/lib/types';
import { TransparentSelect } from '@/components/ui/transparent-select';

export default function AdminEnquiriesPage() {
  const [items, setItems] = useState<ContactEnquiry[]>([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/content/enquiries');
      const data = (await res.json()) as { items?: ContactEnquiry[] };
      setItems(data.items ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id: string, status: 'new' | 'contacted' | 'resolved') {
    await fetch(`/api/admin/content/enquiries/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, status } : x)));
  }

  async function handleDelete(item: ContactEnquiry) {
    if (!window.confirm(`Delete enquiry from ${item.name}?`)) return;
    await fetch(`/api/admin/content/enquiries/${item.id}`, { method: 'DELETE' });
    setItems((prev) => prev.filter((x) => x.id !== item.id));
  }

  const visible = items.filter((i) => !filter || i.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-navy-700">Student Enquiries</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Messages submitted by students and parents through the Contact Us page.
          </p>
        </div>
        <TransparentSelect
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-10 rounded-lg px-3 text-sm"
        >
          <option value="">All Enquiries ({items.length})</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="resolved">Resolved</option>
        </TransparentSelect>
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">Loading enquiries…</p>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-12 text-center">
          <Inbox className="mx-auto h-10 w-10 text-navy-300" />
          <p className="mt-3 text-sm font-semibold text-navy-700">No enquiries yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Student enquiries submitted on the Contact page will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-navy-700">
                    {item.name} {item.subject ? `— ${item.subject}` : ''}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    {item.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 text-gold-600" /> {item.phone}
                      </span>
                    )}
                    {item.email && (
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5 text-gold-600" /> {item.email}
                      </span>
                    )}
                    {item.destination && (
                      <span className="inline-flex items-center gap-1">
                        <Globe2 className="h-3.5 w-3.5 text-gold-600" /> {item.destination}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(item.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <TransparentSelect
                    value={item.status}
                    onChange={(e) =>
                      updateStatus(item.id, e.target.value as 'new' | 'contacted' | 'resolved')
                    }
                    className="h-8 rounded-full px-3 text-xs font-semibold text-navy-700"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="resolved">Resolved</option>
                  </TransparentSelect>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="rounded-full p-1.5 text-red-600 hover:bg-red-50"
                    title="Delete enquiry"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line rounded-xl bg-offwhite p-3.5 text-sm text-charcoal">
                {item.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
