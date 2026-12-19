import type { Metadata } from 'next';
import { LegalDocumentPage } from '@/components/public/legal-page';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'AI Practice Disclaimer',
  description:
    'Important disclaimer explaining that AI IELTS/PTE scores and feedback are unofficial practice estimates.',
  alternates: { canonical: '/ai-disclaimer' },
};

export default function AiDisclaimerPage() {
  return <LegalDocumentPage slug="ai-disclaimer" />;
}
