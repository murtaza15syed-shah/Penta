import type { Metadata } from 'next';
import { LegalDocumentPage } from '@/components/public/legal-page';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: 'Cookie Policy for PENTA Foreign Education.',
  alternates: { canonical: '/cookie-policy' },
};

export default function CookiePolicyPage() {
  return <LegalDocumentPage slug="cookie-policy" />;
}
