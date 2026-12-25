import type { Metadata } from 'next';
import { isAiConfigured } from '@/lib/ai';
import { getSiteSettings } from '@/lib/content';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/whatsapp';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { AssistantChatClient } from '@/components/student-corner/assistant-chat-client';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'AI Study Abroad Assistant',
  description:
    'Ask PENTA’s AI Study Abroad Assistant general questions about study destinations, courses, scholarships and application steps.',
  alternates: { canonical: '/student-corner/assistant' },
};

export default async function AssistantPage({
  searchParams,
}: {
  searchParams?: { q?: string | string[] };
}) {
  const settings = await getSiteSettings();
  const wa = buildWhatsAppLink(settings, WHATSAPP_MESSAGES.general);
  const rawQuery = searchParams?.q;
  const initialQuestion = Array.isArray(rawQuery) ? rawQuery[0] : rawQuery;

  return (
    <PublicLayout whatsAppMessage={WHATSAPP_MESSAGES.general}>
      <PageHero
        eyebrow="AI Student Corner"
        title="AI Study Abroad Assistant"
        subtitle="Get clear, honest answers to general study-abroad questions grounded in PENTA information — with instant access to human consultants whenever you need personal advice."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Student Corner', href: '/student-corner' },
          { label: 'AI Assistant' },
        ]}
      />
      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta">
          <AssistantChatClient
            aiConfigured={isAiConfigured()}
            waHref={wa.href}
            waConfigured={wa.configured}
            initialQuestion={initialQuestion}
          />
        </div>
      </section>
    </PublicLayout>
  );
}
