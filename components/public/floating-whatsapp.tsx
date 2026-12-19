'use client';

import { MessageCircle } from 'lucide-react';

interface FloatingWhatsAppProps {
  href: string;
  configured: boolean;
}

export function FloatingWhatsApp({ href, configured }: FloatingWhatsAppProps) {
  if (!configured) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with PENTA consultants on WhatsApp"
      className="penta-pc-pop fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2"
    >
      <MessageCircle className="h-7 w-7" aria-hidden="true" />
    </a>
  );
}
