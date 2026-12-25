import type { Metadata } from 'next';
import Link from 'next/link';
import { Compass, Eye, HeartHandshake, CheckCircle2, MessageCircle, Users } from 'lucide-react';
import { getPageBySlug, getSiteSettings } from '@/lib/content';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/whatsapp';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('about');
  return {
    title: page?.seo_title || 'About Us',
    description:
      page?.seo_description ||
      'Learn about PENTA Foreign Education, our mission, vision, values and approach to student guidance.',
    alternates: { canonical: '/about' },
  };
}

export default async function AboutPage() {
  const [page, settings] = await Promise.all([getPageBySlug('about'), getSiteSettings()]);
  const wa = buildWhatsAppLink(settings, WHATSAPP_MESSAGES.general);

  const c = (page?.content ?? {}) as Record<string, unknown>;
  const introduction = typeof c.introduction === 'string' ? c.introduction : '';
  const mission = typeof c.mission === 'string' ? c.mission : '';
  const vision = typeof c.vision === 'string' ? c.vision : '';
  const values = Array.isArray(c.values)
    ? (c.values as Array<{ title: string; description: string }>)
    : [];
  const approach = Array.isArray(c.approach) ? (c.approach as string[]) : [];
  const team = Array.isArray(c.team)
    ? (c.team as Array<{ name: string; role: string; bio?: string; photo_url?: string }>)
    : [];

  return (
    <PublicLayout whatsAppMessage={WHATSAPP_MESSAGES.general}>
      <PageHero
        eyebrow="Who We Are"
        title={page?.title || `About ${settings.company_name}`}
        subtitle={
          page?.subtitle || 'Honest, student-first guidance for international education.'
        }
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'About Us' }]}
      />

      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta space-y-12">
          {/* Introduction */}
          <div className="rounded-2xl border border-navy-100 bg-white p-7 shadow-sm sm:p-10">
            <h2 className="text-2xl font-semibold text-navy-700 sm:text-3xl">
              Our Purpose
            </h2>
            <p className="mt-4 max-w-4xl whitespace-pre-line text-base leading-relaxed text-charcoal">
              {introduction}
            </p>

            {(mission || vision) && (
              <div className="mt-8 grid gap-6 md:grid-cols-2">
                {mission && (
                  <div className="rounded-2xl bg-navy-700 p-6 text-white">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-navy-600 text-gold-400">
                      <Compass className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-xl font-semibold text-white">Our Mission</h3>
                    <p className="mt-2 text-sm leading-relaxed text-navy-100">{mission}</p>
                  </div>
                )}
                {vision && (
                  <div className="rounded-2xl border border-gold-200 bg-gold-50 p-6">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gold-200 text-navy-800">
                      <Eye className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-xl font-semibold text-navy-800">Our Vision</h3>
                    <p className="mt-2 text-sm leading-relaxed text-navy-800/90">{vision}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Values */}
          {values.length > 0 && (
            <div>
              <div className="mb-6 flex items-center gap-2.5">
                <HeartHandshake className="h-6 w-6 text-gold-600" />
                <h2 className="text-2xl font-semibold text-navy-700 sm:text-3xl">
                  Our Core Values
                </h2>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {values.map((v, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm"
                  >
                    <h3 className="text-lg font-semibold text-navy-700">{v.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {v.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Approach to student guidance */}
          {approach.length > 0 && (
            <div className="rounded-2xl border border-navy-100 bg-white p-7 shadow-sm sm:p-10">
              <h2 className="text-2xl font-semibold text-navy-700 sm:text-3xl">
                Our Approach to Student Guidance
              </h2>
              <ul className="mt-6 space-y-4">
                {approach.map((step, i) => (
                  <li key={i} className="flex items-start gap-3 text-base text-charcoal">
                    <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-gold-600" />
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Team section — ONLY rendered if actual team information is provided */}
          {team.length > 0 && (
            <div>
              <div className="mb-6 flex items-center gap-2.5">
                <Users className="h-6 w-6 text-gold-600" />
                <h2 className="text-2xl font-semibold text-navy-700 sm:text-3xl">Our Team</h2>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {team.map((member, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm"
                  >
                    {member.photo_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={member.photo_url}
                        alt={member.name}
                        loading="lazy"
                        decoding="async"
                        className="mb-4 h-20 w-20 rounded-full object-cover"
                      />
                    )}
                    <h3 className="text-lg font-semibold text-navy-700">{member.name}</h3>
                    <p className="text-sm font-medium text-gold-700">{member.role}</p>
                    {member.bio && (
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {member.bio}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CTA */}
          <div className="rounded-2xl bg-navy-700 p-8 text-center text-white sm:p-10">
            <h2 className="text-2xl font-semibold text-white sm:text-3xl">
              Ready to talk through your study abroad options?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-navy-100 sm:text-base">
              Reach out for an honest, pressure-free conversation with a PENTA consultant.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {wa.configured ? (
                <a
                  href={wa.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white transition hover:brightness-95"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat With Our Consultants
                </a>
              ) : (
                <RectangleButtons
                  variant="launch-button"
                  mode="dark"
                  hue={0}
                  saturation={1}
                  brightness={1}
                  size="md"
                  href="/contact"
                >
                  Contact PENTA
                </RectangleButtons>
              )}
              <Link
                href="/services"
                className="inline-flex items-center rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Explore Our Services
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
