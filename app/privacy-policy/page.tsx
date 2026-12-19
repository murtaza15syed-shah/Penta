import type { Metadata } from 'next';
import { LegalDocumentPage } from '@/components/public/legal-page';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for PENTA Foreign Education.',
  alternates: { canonical: '/privacy-policy' },
};

export default function PrivacyPolicyPage() {
  return <LegalDocumentPage slug="privacy-policy" />;
}
