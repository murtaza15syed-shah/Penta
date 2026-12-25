'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bot, Send, MessageCircle, Wrench, AlertCircle, User } from 'lucide-react';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  suggestWhatsApp?: boolean;
}

const STARTERS = [
  'Which study destinations does PENTA cover?',
  'Compare studying a master’s in the UK vs Germany',
  'What services does PENTA provide for applications and visas?',
  'How should I prepare for IELTS or PTE before applying?',
];

export function AssistantChatClient({
  aiConfigured,
  waHref,
  waConfigured,
  initialQuestion,
}: {
  aiConfigured: boolean;
  waHref: string;
  waConfigured: boolean;
  initialQuestion?: string;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Hello! I am the PENTA Foreign Education AI Study Abroad Assistant. Ask me general questions about study destinations, courses, scholarships, or how PENTA can guide your application. For personal eligibility checks or exact university fees, I will connect you with a human PENTA consultant.',
    },
  ]);
  const [input, setInput] = useState(initialQuestion?.trim() || '');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [configWarning, setConfigWarning] = useState(!aiConfigured);
  const autoSentRef = useRef(false);

  useEffect(() => {
    const q = initialQuestion?.trim();
    if (!q || autoSentRef.current) return;
    autoSentRef.current = true;
    if (aiConfigured) {
      void sendMessage(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion, aiConfigured]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setError('');
    const nextHistory: ChatMessage[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/student-corner/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = (await res.json()) as {
        configured?: boolean;
        reply?: string;
        suggestWhatsApp?: boolean;
        error?: string;
      };
      if (data.configured === false) {
        setConfigWarning(true);
        setError(data.error || 'AI Assistant is not configured yet.');
        return;
      }
      if (!res.ok || !data.reply) {
        setError(data.error || 'Could not reach the assistant right now.');
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply!,
          suggestWhatsApp: data.suggestWhatsApp,
        },
      ]);
    } catch {
      setError('Network error while contacting the assistant.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {configWarning && (
        <div className="flex items-start gap-3 rounded-2xl border border-gold-300 bg-gold-50 p-5 text-sm text-navy-900">
          <Wrench className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" />
          <div>
            <p className="font-semibold">AI Study Abroad Assistant Waiting for Server API Key</p>
            <p className="mt-1 text-xs leading-relaxed text-navy-800">
              Add <code className="rounded bg-white px-1.5 py-0.5">OPENAI_API_KEY</code> on the server to activate live AI chat. Meanwhile, you can speak directly with a human PENTA consultant or browse our destinations, courses and mock tests.
            </p>
          </div>
        </div>
      )}

      {/* Chat Box */}
      <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-navy-100 bg-navy-700 px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gold-500 text-navy-900">
              <Bot className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-white">PENTA AI Study Abroad Assistant</h2>
              <p className="text-xs text-navy-200">
                General guidance grounded in PENTA website information
              </p>
            </div>
          </div>
          {waConfigured ? (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-1.5 text-xs font-semibold text-white sm:inline-flex"
            >
              <MessageCircle className="h-3.5 w-3.5" /> Speak to Human Consultant
            </a>
          ) : (
            <RectangleButtons
              variant="launch-button"
              mode="dark"
              hue={0}
              saturation={1}
              brightness={1}
              size="xs"
              href="/contact"
              className="hidden sm:inline-flex"
            >
              Contact Human Consultant
            </RectangleButtons>
          )}
        </div>

        <div className="max-h-[480px] space-y-4 overflow-y-auto bg-offwhite p-5 sm:p-6">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'assistant' && (
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-700 text-gold-400">
                  <Bot className="h-4 w-4" />
                </span>
              )}
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                  m.role === 'user'
                    ? 'bg-navy-700 text-white'
                    : 'border border-navy-100 bg-white text-charcoal'
                }`}
              >
                <p className="whitespace-pre-line">{m.content}</p>
                {m.suggestWhatsApp && (
                  <div className="mt-3 border-t border-navy-50 pt-2.5">
                    {waConfigured ? (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-1.5 text-xs font-semibold text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> Chat With a PENTA Consultant on WhatsApp
                      </a>
                    ) : (
                      <RectangleButtons
                        variant="launch-button"
                        mode="dark"
                        hue={0}
                        saturation={1}
                        brightness={1}
                        size="xs"
                        href="/contact"
                      >
                        Contact a PENTA Consultant
                      </RectangleButtons>
                    )}
                  </div>
                )}
              </div>
              {m.role === 'user' && (
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-100 text-gold-800">
                  <User className="h-4 w-4" />
                </span>
              )}
            </div>
          ))}
          {sending && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Bot className="h-4 w-4 animate-bounce text-navy-700" />
              Thinking…
            </div>
          )}
        </div>

        {/* Starter questions */}
        <div className="flex flex-wrap gap-2 border-t border-navy-100 bg-white px-5 py-3">
          {STARTERS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q)}
              disabled={sending}
              className="rounded-full border border-navy-200 bg-offwhite px-3 py-1 text-xs font-medium text-navy-700 transition hover:border-gold-400 hover:bg-gold-50"
            >
              {q}
            </button>
          ))}
        </div>

        {error && (
          <div className="mx-5 mb-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex gap-2 border-t border-navy-100 bg-white p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about destinations, courses, scholarships or study steps…"
            className="h-11 flex-1 rounded-full border border-input bg-offwhite px-4 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
          />
          <RectangleButtons
            variant="launch-button"
            mode="dark"
            tone="navy"
            size="sm"
            type="submit"
            disabled={sending || !input.trim()}
            leadingIcon={<Send className="h-4 w-4" />}
            surfaceClassName="h-11 px-5 text-sm"
          >
            Send
          </RectangleButtons>
        </form>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        AI responses are for general guidance only and may not reflect the latest university or
        embassy updates.{' '}
        <Link href="/ai-disclaimer" className="underline">
          Read AI Practice Disclaimer
        </Link>
      </p>
    </div>
  );
}
