import type { Metadata } from 'next';
import { LegalDocumentPage } from '@/components/public/legal-page';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Terms and Conditions',
  description: 'Terms and Conditions for PENTA Foreign Education.',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return <LegalDocumentPage slug="terms" />;
}
