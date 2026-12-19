import type { SiteSettings } from './types';

export interface WhatsAppLink {
  href: string;
  configured: boolean;
}

export function buildWhatsAppLink(
  settings: Pick<SiteSettings, 'whatsapp_number'> | null | undefined,
  message?: string
): WhatsAppLink {
  const number = settings?.whatsapp_number?.replace(/\D/g, '') ?? '';
  if (!number) {
    return { href: '/contact', configured: false };
  }
  const text = message ?? 'Hello PENTA Foreign Education. I would like to discuss studying abroad.';
  return {
    href: `https://wa.me/${number}?text=${encodeURIComponent(text)}`,
    configured: true,
  };
}

export const WHATSAPP_MESSAGES = {
  homepage: 'Hello PENTA Foreign Education. I would like to discuss studying abroad.',
  destination: (country: string) =>
    `Hello PENTA. I am interested in studying in ${country}. Please guide me.`,
  university: (name: string) =>
    `Hello PENTA. I would like information about ${name}.`,
  course: (name: string) =>
    `Hello PENTA. I would like information about studying ${name}.`,
  scholarship: (title: string) =>
    `Hello PENTA. I would like information about the ${title} scholarship.`,
  service: (name: string) =>
    `Hello PENTA. I would like to know more about your ${name} service.`,
  general: 'Hello PENTA Foreign Education. I would like to discuss studying abroad.',
};
