import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Clock, User, MessageCircle, ArrowLeft } from 'lucide-react';
import { getBlogPostBySlug, getSiteSettings } from '@/lib/content';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/whatsapp';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

export const revalidate = 0;

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = await getBlogPostBySlug(params.slug);
  if (!post) return { title: 'Article Not Found' };
  return {
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.seo_title || post.title,
      description: post.seo_description || post.excerpt,
      type: 'article',
      ...(post.cover_image_url ? { images: [{ url: post.cover_image_url }] } : {}),
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const [post, settings] = await Promise.all([
    getBlogPostBySlug(params.slug),
    getSiteSettings(),
  ]);
  if (!post) notFound();

  const wa = buildWhatsAppLink(settings, WHATSAPP_MESSAGES.general);

  return (
    <PublicLayout whatsAppMessage={WHATSAPP_MESSAGES.general}>
      <PageHero
        eyebrow={post.category}
        title={post.title}
        subtitle={post.excerpt}
        imageUrl={post.cover_image_url || undefined}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Study Guides', href: '/blog' },
          { label: post.title },
        ]}
      />

      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta max-w-4xl space-y-8">
          <article className="rounded-2xl border border-navy-100 bg-white p-7 shadow-sm sm:p-10">
            <div className="mb-6 flex flex-wrap items-center gap-4 border-b border-navy-50 pb-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-medium text-navy-700">
                <User className="h-3.5 w-3.5 text-gold-600" /> {post.author_name}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-gold-600" /> {post.read_time_minutes} min read
              </span>
              {post.published_at && (
                <span>Published {new Date(post.published_at).toLocaleDateString()}</span>
              )}
            </div>

            <div className="whitespace-pre-line text-base leading-relaxed text-charcoal">
              {post.body}
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-navy-100 pt-6">
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-gold-600"
              >
                <ArrowLeft className="h-4 w-4" /> Back to All Study Guides
              </Link>
              {wa.configured ? (
                <a
                  href={wa.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:brightness-95"
                >
                  <MessageCircle className="h-4 w-4" /> Ask a PENTA Consultant
                </a>
              ) : (
                <RectangleButtons
                  variant="launch-button"
                  mode="dark"
                  hue={0}
                  saturation={1}
                  brightness={1}
                  size="sm"
                  href="/contact"
                >
                  Contact PENTA
                </RectangleButtons>
              )}
            </div>
          </article>
        </div>
      </section>
    </PublicLayout>
  );
}
