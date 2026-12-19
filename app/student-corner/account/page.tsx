import type { Metadata } from 'next';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { StudentAccountClient } from '@/components/student-corner/student-account-client';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Student Progress & Account',
  description:
    'Sign in or create an optional free PENTA Student Corner account to save your IELTS/PTE practice results and track progress.',
  alternates: { canonical: '/student-corner/account' },
};

export default function StudentAccountPage() {
  return (
    <PublicLayout>
      <PageHero
        eyebrow="AI Student Corner"
        title="Student Account & Progress"
        subtitle="Track your saved IELTS/PTE mock test scores and AI writing & speaking practice history. Creating an account is completely optional."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Student Corner', href: '/student-corner' },
          { label: 'Account' },
        ]}
      />
      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta">
          <StudentAccountClient />
        </div>
      </section>
    </PublicLayout>
  );
}
