'use client';

import { useState } from 'react';
import { CheckCircle2, Send, AlertCircle } from 'lucide-react';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { TransparentSelect } from '@/components/ui/transparent-select';

export function ContactEnquiryForm({
  destinations,
  sourcePage = '/contact',
}: {
  destinations: { name: string; slug: string }[];
  sourcePage?: string;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [destination, setDestination] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          destination,
          subject,
          message,
          source_page: sourcePage,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not submit your enquiry. Please try again.');
        return;
      }
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setDestination('');
      setSubject('');
      setMessage('');
    } catch {
      setError('Network error while sending your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <h3 className="mt-3 text-xl font-semibold text-emerald-900">Enquiry Received</h3>
        <p className="mt-2 text-sm text-emerald-800">
          Thank you for contacting PENTA Foreign Education. Our team has received your enquiry and
          will get back to you using the details you provided.
        </p>
        <RectangleButtons
          variant="launch-button"
          mode="dark"
          tone="navy"
          size="sm"
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-5"
        >
          Send Another Enquiry
        </RectangleButtons>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block text-xs font-semibold text-navy-700">
            Full Name *
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="h-11 w-full rounded-lg border border-input bg-offwhite px-3.5 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="contact-phone" className="mb-1.5 block text-xs font-semibold text-navy-700">
            Phone / WhatsApp Number
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+92 300 0000000"
            className="h-11 w-full rounded-lg border border-input bg-offwhite px-3.5 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-email" className="mb-1.5 block text-xs font-semibold text-navy-700">
            Email Address
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-11 w-full rounded-lg border border-input bg-offwhite px-3.5 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="contact-dest" className="mb-1.5 block text-xs font-semibold text-navy-700">
            Preferred Destination
          </label>
          <TransparentSelect
            id="contact-dest"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="h-11 w-full rounded-lg px-3.5 text-sm"
          >
            <option value="">Not sure yet</option>
            {destinations.map((d) => (
              <option key={d.slug} value={d.name}>
                {d.name}
              </option>
            ))}
          </TransparentSelect>
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="mb-1.5 block text-xs font-semibold text-navy-700">
          Topic / Study Level
        </label>
        <input
          id="contact-subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="e.g. Master's in Computer Science, Undergraduate UK 2027, IELTS guidance"
          className="h-11 w-full rounded-lg border border-input bg-offwhite px-3.5 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-xs font-semibold text-navy-700">
          How can we help you? *
        </label>
        <textarea
          id="contact-message"
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your academic background, preferred country or questions…"
          className="w-full rounded-lg border border-input bg-offwhite p-3.5 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
        />
      </div>

      <RectangleButtons
        variant="launch-button"
        mode="dark"
        tone="navy"
        size="md"
        type="submit"
        disabled={submitting}
        leadingIcon={<Send className="h-4 w-4" />}
      >
        {submitting ? 'Sending Enquiry…' : 'Send Enquiry'}
      </RectangleButtons>
    </form>
  );
}
