import type { Metadata } from 'next';
import { LegalDocumentPage } from '@/components/public/legal-page';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Study Guidance Disclaimer',
  description:
    'Important disclaimer explaining that university admission, scholarship and visa decisions belong to official institutions and authorities.',
  alternates: { canonical: '/study-guidance-disclaimer' },
};

export default function StudyGuidanceDisclaimerPage() {
  return <LegalDocumentPage slug="study-guidance-disclaimer" />;
}
