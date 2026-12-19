import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getMockTestForAttempt } from '@/lib/content';
import { PublicLayout } from '@/components/public/public-layout';
import { MockTestRunner } from '@/components/student-corner/mock-test-runner';

export const revalidate = 0;

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const loaded = await getMockTestForAttempt(params.slug);
  if (!loaded) return { title: 'Test Not Found' };
  return {
    title: loaded.test.title,
    description: loaded.test.description,
  };
}

export default async function IeltsTestRunnerPage({
  params,
}: {
  params: { slug: string };
}) {
  const loaded = await getMockTestForAttempt(params.slug);
  if (!loaded || loaded.test.exam_type !== 'IELTS') notFound();

  return (
    <PublicLayout overlayHero={false}>
      <section className="bg-offwhite py-10 lg:py-14">
        <div className="container-penta">
          <MockTestRunner test={loaded.test} questions={loaded.questions} />
        </div>
      </section>
    </PublicLayout>
  );
}
