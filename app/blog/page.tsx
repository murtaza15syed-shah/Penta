import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Clock, Newspaper } from 'lucide-react';
import { getBlogPosts } from '@/lib/content';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { WHATSAPP_MESSAGES } from '@/lib/whatsapp';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Study Abroad Guides & Articles',
  description:
    'Practical guides from PENTA Foreign Education on choosing study destinations, IELTS vs PTE preparation, scholarships and international admissions.',
  alternates: { canonical: '/blog' },
};

export default async function BlogPage() {
  const posts = await getBlogPosts();

  return (
    <PublicLayout whatsAppMessage={WHATSAPP_MESSAGES.general}>
      <PageHero
        eyebrow="Resources & Guides"
        title="Study Abroad Guides & Articles"
        subtitle="Clear, practical reading for Pakistani students and parents planning international higher education."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Study Guides' }]}
      />

      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta">
          {posts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-12 text-center">
              <Newspaper className="mx-auto h-10 w-10 text-navy-300" />
              <h2 className="mt-4 text-xl font-semibold text-navy-700">Guides Coming Soon</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Study abroad guides and tips will appear here once published by PENTA.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >
                  {post.cover_image_url && (
                    <div className="h-48 w-full overflow-hidden bg-navy-800">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={post.cover_image_url}
                        alt={post.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-full bg-gold-100 px-2.5 py-0.5 font-semibold text-gold-800">
                        {post.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" /> {post.read_time_minutes} min read
                      </span>
                    </div>
                    <h2 className="mt-3 text-xl font-semibold text-navy-700 group-hover:text-gold-600">
                      {post.title}
                    </h2>
                    <p className="mt-2 flex-1 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                      {post.excerpt}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 group-hover:text-gold-600">
                      Read Article <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
