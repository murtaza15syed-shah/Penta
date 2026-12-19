import Link from 'next/link';
import {
  ArrowRight,
  MessageCircle,
  Quote,
  HelpCircle,
  Globe2,
} from 'lucide-react';
import type { HomepageSection, SiteSettings } from '@/lib/types';
import {
  InteractiveDestinationCard,
  InteractiveLinkCard,
  InteractiveWhyCard,
} from '@/components/public/interactive-icon-badge';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/whatsapp';

const str = (c: Record<string, unknown>, k: string, fallback = '') =>
  typeof c[k] === 'string' ? (c[k] as string) : fallback;

function resolveTone(
  section: HomepageSection,
  fallback: 'light' | 'white' | 'navy'
): 'light' | 'white' | 'navy' {
  if (
    section.background_tone === 'light' ||
    section.background_tone === 'white' ||
    section.background_tone === 'navy'
  ) {
    return section.background_tone;
  }
  return fallback;
}

export function SectionShell({
  sectionKey,
  heading,
  subtext,
  children,
  tone = 'light',
}: {
  sectionKey: string;
  heading?: string;
  subtext?: string;
  children: React.ReactNode;
  tone?: 'light' | 'white' | 'navy';
}) {
  const tones = {
    light: 'bg-offwhite',
    white: 'bg-white',
    navy: 'bg-navy-700 text-white',
  };
  return (
    <section id={sectionKey} className={`${tones[tone]} py-14 lg:py-20`}>
      <div className="container-penta">
        {heading && (
          <div className="mb-10 max-w-2xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">
              PENTA
            </p>
            <h2 className={`text-3xl font-semibold lg:text-4xl ${tone === 'navy' ? 'text-white' : ''}`}>
              {heading}
            </h2>
            {subtext && (
              <p
                className={`mt-3 text-base leading-relaxed ${
                  tone === 'navy' ? 'text-navy-100' : 'text-muted-foreground'
                }`}
              >
                {subtext}
              </p>
            )}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

export function SectionLink({
  href,
  label,
  tone = 'light',
}: {
  href: string;
  label: string;
  tone?: 'light' | 'navy';
}) {
  return (
    <Link
      href={href}
      className={`penta-pc-pop-link inline-flex items-center gap-1.5 text-sm font-semibold transition-colors ${
        tone === 'navy' ? 'text-gold-400 hover:text-gold-300' : 'text-navy-700 hover:text-gold-600'
      }`}
    >
      {label}
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}

export function WhatsAppCta({
  href,
  label,
  block = false,
}: {
  href: string;
  label: string;
  block?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`penta-pc-pop inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-95 ${
        block ? 'w-full' : ''
      }`}
    >
      <MessageCircle className="h-4 w-4" aria-hidden="true" />
      {label}
    </a>
  );
}

function ActionButton({
  href,
  label,
  waHref,
  waConfigured,
  variant = 'primary',
}: {
  href: string;
  label: string;
  waHref: string;
  waConfigured: boolean;
  variant?: 'primary' | 'secondary';
}) {
  if (!label) return null;
  if (href === 'whatsapp') {
    if (waConfigured) {
      return <WhatsAppCta href={waHref} label={label} />;
    }
    return (
      <RectangleButtons
        variant="launch-button"
        mode="dark"
        hue={0}
        saturation={1}
        brightness={1}
        size="md"
        href="/contact"
      >
        {label}
      </RectangleButtons>
    );
  }
  const targetHref = href || '/contact';
  const external = targetHref.startsWith('http');

  if (variant === 'primary') {
    return (
      <RectangleButtons
        variant="launch-button"
        mode="dark"
        hue={0}
        saturation={1}
        brightness={1}
        size="md"
        href={targetHref}
        external={external}
      >
        {label}
      </RectangleButtons>
    );
  }

  const cls =
    'penta-pc-pop inline-flex items-center justify-center rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20';

  if (external) {
    return (
      <a href={targetHref} target="_blank" rel="noopener noreferrer" className={cls}>
        {label}
      </a>
    );
  }
  return (
    <Link href={targetHref} className={cls}>
      {label}
    </Link>
  );
}

/* ───────── Hero ───────── */

export function Hero({
  section,
  waHref,
  waConfigured,
}: {
  section: HomepageSection;
  waHref: string;
  waConfigured: boolean;
}) {
  const c = section.content;
  const imageUrl = str(c, 'image_url');
  return (
    <section className="relative isolate flex min-h-[590px] items-center overflow-hidden bg-navy-800 lg:min-h-[690px]">
      {imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt="International students on a university campus"
          decoding="async"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
      )}
      <div
        className="absolute inset-0 -z-10 bg-navy-800"
        style={{
          opacity: (typeof c.overlay_opacity === 'number' ? c.overlay_opacity : 60) / 100,
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-navy-950/55 to-transparent"
        aria-hidden="true"
      />
      <div className="container-penta pb-20 pt-[124px] lg:pb-24 lg:pt-[152px]">
        <div className="max-w-2xl">
          <h1 className="text-balance text-4xl font-semibold text-white sm:text-5xl lg:text-6xl">
            {str(c, 'headline', 'Your Future Has No Borders.')}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-navy-100 sm:text-lg">
            {str(c, 'subtext')}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <ActionButton
              href={str(c, 'primary_button_link', 'whatsapp')}
              label={str(c, 'primary_button_label', 'Chat With Our Consultants')}
              waHref={waHref}
              waConfigured={waConfigured}
              variant="primary"
            />
            {str(c, 'secondary_button_label') && (
              <ActionButton
                href={str(c, 'secondary_button_link', '/destinations')}
                label={str(c, 'secondary_button_label', 'Explore Destinations')}
                waHref={waHref}
                waConfigured={waConfigured}
                variant="secondary"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Destinations grid ───────── */

export function DestinationsSection({
  section,
  destinations,
}: {
  section: HomepageSection;
  destinations: {
    id: string;
    slug: string;
    name: string;
    flag_emoji: string;
    image_url?: string;
    short_description: string;
  }[];
}) {
  const c = section.content;
  const tone = resolveTone(section, 'light');
  return (
    <SectionShell
      sectionKey={section.section_key}
      heading={str(c, 'heading')}
      subtext={str(c, 'subtext')}
      tone={tone}
    >
      {destinations.length === 0 ? (
        <p className="rounded-xl border border-dashed border-navy-200 bg-white p-8 text-center text-sm text-muted-foreground">
          Study destinations will appear here once published.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {destinations.map((d) => (
            <InteractiveDestinationCard
              key={d.id}
              href={`/destinations/${d.slug}`}
              className="flex flex-col overflow-hidden rounded-xl border border-navy-100 bg-white shadow-sm hover:border-gold-300"
            >
              <div className="relative h-40 w-full overflow-hidden bg-navy-800">
                {d.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={d.image_url}
                    alt={`Study in ${d.name}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-navy-700 to-navy-900 text-gold-400">
                    <Globe2 className="h-10 w-10" aria-hidden="true" />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-900/55 via-transparent to-transparent" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-lg font-semibold text-navy-700 group-hover:text-gold-600">
                  {d.name}
                </h3>
                <p className="mt-2 flex-1 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                  {d.short_description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-navy-700">
                  Explore More{' '}
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </InteractiveDestinationCard>
          ))}
        </div>
      )}
      {str(c, 'link_label') && str(c, 'link_href') && (
        <div className="mt-8">
          <SectionLink
            href={str(c, 'link_href')}
            label={str(c, 'link_label')}
            tone={tone === 'navy' ? 'navy' : 'light'}
          />
        </div>
      )}
    </SectionShell>
  );
}

/* ───────── Why Choose PENTA ───────── */

export function WhySection({ section }: { section: HomepageSection }) {
  const c = section.content;
  const items = Array.isArray(c.items)
    ? (c.items as { icon: string; title: string; description: string }[])
    : [];
  const tone = resolveTone(section, 'white');
  return (
    <SectionShell
      sectionKey={section.section_key}
      heading={str(c, 'heading')}
      subtext={str(c, 'subtext')}
      tone={tone}
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => (
          <InteractiveWhyCard
            key={`${item.title}-${idx}`}
            icon={item.icon || 'compass'}
            title={item.title}
            description={item.description}
          />
        ))}
      </div>
    </SectionShell>
  );
}

/* ───────── Services ───────── */

export function ServicesSection({
  section,
  services,
}: {
  section: HomepageSection;
  services: {
    id: string;
    slug: string;
    title: string;
    icon: string;
    short_description: string;
  }[];
}) {
  const c = section.content;
  const tone = resolveTone(section, 'light');
  return (
    <SectionShell
      sectionKey={section.section_key}
      heading={str(c, 'heading')}
      subtext={str(c, 'subtext')}
      tone={tone}
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <InteractiveLinkCard
            key={s.id}
            href={`/services/${s.slug}`}
            icon={s.icon}
            badgeClassName="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-navy-700 text-gold-400"
            cardClassName="flex flex-col rounded-xl border border-navy-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-gold-300 hover:shadow-lg"
          >
            <h3 className="mt-4 text-base font-semibold text-navy-700 group-hover:text-gold-600">
              {s.title}
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
              {s.short_description}
            </p>
          </InteractiveLinkCard>
        ))}
      </div>
      {str(c, 'link_label') && str(c, 'link_href') && (
        <div className="mt-8">
          <SectionLink
            href={str(c, 'link_href')}
            label={str(c, 'link_label')}
            tone={tone === 'navy' ? 'navy' : 'light'}
          />
        </div>
      )}
    </SectionShell>
  );
}

/* ───────── Universities ───────── */

export function UniversitiesSection({
  section,
  universities,
  settings,
}: {
  section: HomepageSection;
  universities: {
    id: string;
    slug: string;
    name: string;
    description: string;
    logo_url?: string;
    destination?: { name: string; flag_emoji: string } | null;
  }[];
  settings: SiteSettings;
}) {
  const c = section.content;
  const tone = resolveTone(section, 'white');
  return (
    <SectionShell
      sectionKey={section.section_key}
      heading={str(c, 'heading')}
      subtext={str(c, 'subtext')}
      tone={tone}
    >
      {universities.length === 0 ? (
        <p className="rounded-xl border border-dashed border-navy-200 bg-white p-8 text-center text-sm text-muted-foreground">
          Featured universities will appear here once listings are published by PENTA.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {universities.map((u) => {
            const uniWa = buildWhatsAppLink(settings, WHATSAPP_MESSAGES.university(u.name));
            return (
              <div
                key={u.id}
                className="flex flex-col rounded-xl border border-navy-100 bg-white p-6 text-charcoal shadow-sm"
              >
                <div className="flex items-start gap-3">
                  {u.logo_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={u.logo_url}
                      alt={`${u.name} logo`}
                      loading="lazy"
                      decoding="async"
                      className="h-11 w-11 shrink-0 rounded-lg border border-navy-100 object-contain p-1"
                    />
                  )}
                  <div>
                    <h3 className="text-lg font-semibold text-navy-700">{u.name}</h3>
                    {u.destination && (
                      <p className="mt-1 text-sm text-gold-600">
                        {u.destination.name}
                      </p>
                    )}
                  </div>
                </div>
                <p className="mt-3 flex-1 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                  {u.description}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href={`/universities/${u.slug}`}
                    className="penta-pc-pop inline-flex items-center rounded-full border border-navy-200 px-4 py-2 text-xs font-semibold text-navy-700 transition hover:bg-navy-50"
                  >
                    Explore University
                  </Link>
                  {uniWa.configured && (
                    <a
                      href={uniWa.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="penta-pc-pop inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-white transition hover:brightness-95"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Contact Consultant
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {str(c, 'note') && (
        <p className={`mt-6 text-xs ${tone === 'navy' ? 'text-navy-200' : 'text-muted-foreground'}`}>
          {str(c, 'note')}
        </p>
      )}
      {str(c, 'link_label') && str(c, 'link_href') && (
        <div className="mt-4">
          <SectionLink
            href={str(c, 'link_href')}
            label={str(c, 'link_label')}
            tone={tone === 'navy' ? 'navy' : 'light'}
          />
        </div>
      )}
    </SectionShell>
  );
}

/* ───────── Courses ───────── */

export function CoursesSection({
  section,
  courses,
}: {
  section: HomepageSection;
  courses: {
    id: string;
    slug: string;
    name: string;
    description: string;
    icon: string;
  }[];
}) {
  const c = section.content;
  const tone = resolveTone(section, 'light');
  return (
    <SectionShell
      sectionKey={section.section_key}
      heading={str(c, 'heading')}
      subtext={str(c, 'subtext')}
      tone={tone}
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {courses.map((course) => (
          <InteractiveLinkCard
            key={course.id}
            href={`/courses/${course.slug}`}
            icon={course.icon}
            badgeClassName="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-gold-100 text-gold-700"
            cardClassName="rounded-xl border border-navy-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-gold-300 hover:shadow-lg"
          >
            <h3 className="mt-4 text-base font-semibold text-navy-700 group-hover:text-gold-600">
              {course.name}
            </h3>
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {course.description}
            </p>
          </InteractiveLinkCard>
        ))}
      </div>
      {str(c, 'link_label') && str(c, 'link_href') && (
        <div className="mt-8">
          <SectionLink
            href={str(c, 'link_href')}
            label={str(c, 'link_label')}
            tone={tone === 'navy' ? 'navy' : 'light'}
          />
        </div>
      )}
    </SectionShell>
  );
}

/* ───────── Scholarships ───────── */

export function ScholarshipsSection({
  section,
  scholarships,
}: {
  section: HomepageSection;
  scholarships: {
    id: string;
    slug: string;
    title: string;
    country: string;
    university: string;
    deadline: string | null;
  }[];
}) {
  const c = section.content;
  const tone = resolveTone(section, 'white');
  const today = new Date().toISOString().slice(0, 10);
  return (
    <SectionShell
      sectionKey={section.section_key}
      heading={str(c, 'heading')}
      subtext={str(c, 'subtext')}
      tone={tone}
    >
      {scholarships.length === 0 ? (
        <p className="rounded-xl border border-dashed border-navy-200 bg-white p-8 text-center text-sm text-muted-foreground">
          Scholarship highlights will appear here once published. Availability and eligibility are
          always subject to official university requirements.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {scholarships.slice(0, 6).map((s) => {
            const expired = Boolean(s.deadline && s.deadline < today);
            return (
              <div
                key={s.id}
                className="flex flex-col rounded-xl border border-navy-100 bg-white p-6 text-charcoal shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex w-fit items-center rounded-full bg-gold-100 px-3 py-1 text-xs font-semibold text-gold-700">
                    {s.country || 'Scholarship'}
                  </span>
                  {expired && (
                    <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                      Deadline Passed
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-base font-semibold text-navy-700">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {s.university || s.country}
                </p>
                <div className="mt-5">
                  <Link
                    href={`/scholarships/${s.slug}`}
                    className="penta-pc-pop-link inline-flex items-center gap-1 text-sm font-semibold text-navy-700 hover:text-gold-600"
                  >
                    Learn More <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {str(c, 'link_label') && str(c, 'link_href') && (
        <div className="mt-8">
          <SectionLink
            href={str(c, 'link_href')}
            label={str(c, 'link_label')}
            tone={tone === 'navy' ? 'navy' : 'light'}
          />
        </div>
      )}
    </SectionShell>
  );
}

/* ───────── How It Works ───────── */

export function HowSection({ section }: { section: HomepageSection }) {
  const c = section.content;
  const steps = Array.isArray(c.steps)
    ? (c.steps as { title: string; description: string }[])
    : [];
  const tone = resolveTone(section, 'navy');
  return (
    <SectionShell
      sectionKey={section.section_key}
      heading={str(c, 'heading')}
      subtext={str(c, 'subtext')}
      tone={tone}
    >
      <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((step, i) => (
          <li
            key={`${step.title}-${i}`}
            className={`rounded-xl p-6 ${
              tone === 'navy'
                ? 'bg-navy-600/60'
                : 'border border-navy-100 bg-white shadow-sm'
            }`}
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gold-500 text-sm font-bold text-navy-800">
              {i + 1}
            </span>
            <h3
              className={`mt-4 text-base font-semibold ${
                tone === 'navy' ? 'text-white' : 'text-navy-700'
              }`}
            >
              {step.title}
            </h3>
            <p
              className={`mt-2 text-sm leading-relaxed ${
                tone === 'navy' ? 'text-navy-100' : 'text-muted-foreground'
              }`}
            >
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    </SectionShell>
  );
}

/* ───────── Student Stories ───────── */

export function StoriesSection({
  section,
  testimonials,
}: {
  section: HomepageSection;
  testimonials: {
    id: string;
    student_name: string;
    testimonial: string;
    destination: string;
    university: string;
    photo_url: string;
  }[];
}) {
  const c = section.content;
  const tone = resolveTone(section, 'white');
  return (
    <SectionShell
      sectionKey={section.section_key}
      heading={str(c, 'heading')}
      subtext={str(c, 'subtext')}
      tone={tone}
    >
      {testimonials.length === 0 ? (
        <p className="rounded-xl border border-dashed border-navy-200 bg-white p-8 text-center text-sm text-muted-foreground">
          Student stories will appear here once genuine, approved testimonials are published.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => (
            <figure
              key={t.id}
              className="rounded-xl border border-navy-100 bg-white p-6 text-charcoal shadow-sm"
            >
              <Quote className="h-6 w-6 text-gold-500" aria-hidden="true" />
              <blockquote className="mt-3 text-sm leading-relaxed text-charcoal">
                {t.testimonial}
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-3 border-t border-navy-50 pt-4 text-sm">
                {t.photo_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={t.photo_url}
                    alt={t.student_name}
                    loading="lazy"
                    decoding="async"
                    className="h-10 w-10 rounded-full object-cover"
                  />
                )}
                <div>
                  <span className="font-semibold text-navy-700">{t.student_name}</span>
                  {(t.destination || t.university) && (
                    <span className="block text-xs text-muted-foreground">
                      {[t.university, t.destination].filter(Boolean).join(', ')}
                    </span>
                  )}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </SectionShell>
  );
}

/* ───────── AI Student Corner ───────── */

export function AiCornerSection({ section }: { section: HomepageSection }) {
  const c = section.content;
  const items = Array.isArray(c.items)
    ? (c.items as { icon: string; title: string; description: string; href: string }[])
    : [];
  const tone = resolveTone(section, 'light');
  return (
    <SectionShell
      sectionKey={section.section_key}
      heading={str(c, 'heading')}
      subtext={str(c, 'subtext')}
      tone={tone}
    >
      <div className="grid gap-5 sm:grid-cols-3">
        {items.map((item, idx) => (
          <InteractiveLinkCard
            key={`${item.title}-${idx}`}
            href={item.href || '/student-corner'}
            icon={item.icon || 'bot'}
            badgeClassName="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-navy-700 text-gold-400"
            cardClassName="rounded-xl border border-navy-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-gold-300 hover:shadow-lg"
          >
            <h3 className="mt-4 text-base font-semibold text-navy-700 group-hover:text-gold-600">
              {item.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {item.description}
            </p>
          </InteractiveLinkCard>
        ))}
      </div>
      <div className="mt-8">
        <SectionLink
          href="/student-corner"
          label="Open Full AI Student Corner"
          tone={tone === 'navy' ? 'navy' : 'light'}
        />
      </div>
    </SectionShell>
  );
}

/* ───────── Final CTA ───────── */

export function CtaSection({
  section,
  waHref,
  waConfigured,
}: {
  section: HomepageSection;
  waHref: string;
  waConfigured: boolean;
}) {
  const c = section.content;
  return (
    <section className="bg-navy-700 py-16 lg:py-20">
      <div className="container-penta text-center">
        <h2 className="text-balance text-3xl font-semibold text-white lg:text-4xl">
          {str(c, 'heading', 'Start Your Journey With PENTA.')}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-navy-100">
          {str(c, 'subtext')}
        </p>
        <div className="mt-8 flex justify-center">
          <ActionButton
            href={str(c, 'button_link', 'whatsapp')}
            label={str(c, 'button_label', 'Chat With Our Consultants')}
            waHref={waHref}
            waConfigured={waConfigured}
            variant="primary"
          />
        </div>
      </div>
    </section>
  );
}

/* ───────── Custom Reusable Blocks (Website Editor) ───────── */

export function CustomBlockSection({
  section,
  waHref,
  waConfigured,
}: {
  section: HomepageSection;
  waHref: string;
  waConfigured: boolean;
}) {
  const c = section.content;
  const blockType = section.section_type || 'rich_text';
  const tone = resolveTone(section, 'white');

  if (blockType === 'cta_banner') {
    return <CtaSection section={section} waHref={waHref} waConfigured={waConfigured} />;
  }

  if (blockType === 'feature_grid') {
    return <WhySection section={section} />;
  }

  if (blockType === 'faq_block') {
    const faqs = Array.isArray(c.faqs)
      ? (c.faqs as Array<{ q: string; a: string }>)
      : [];
    return (
      <SectionShell
        sectionKey={section.section_key}
        heading={str(c, 'heading', section.title)}
        subtext={str(c, 'subtext')}
        tone={tone}
      >
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-navy-100 bg-white p-5 text-charcoal shadow-sm"
            >
              <h3 className="flex items-start gap-2.5 text-base font-semibold text-navy-700">
                <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
                {faq.q}
              </h3>
              <p className="mt-2 pl-7 text-sm leading-relaxed text-muted-foreground">{faq.a}</p>
            </div>
          ))}
        </div>
      </SectionShell>
    );
  }

  // Default: rich_text or image_text block
  const imageUrl = str(c, 'image_url');
  const body = str(c, 'body');
  const buttonLabel = str(c, 'button_label');
  const buttonLink = str(c, 'button_link', '/contact');

  return (
    <SectionShell
      sectionKey={section.section_key}
      heading={str(c, 'heading', section.title)}
      subtext={str(c, 'subtext')}
      tone={tone}
    >
      <div className={imageUrl ? 'grid items-center gap-8 lg:grid-cols-2' : 'max-w-3xl'}>
        <div className="space-y-4">
          {body && (
            <p
              className={`whitespace-pre-line text-base leading-relaxed ${
                tone === 'navy' ? 'text-navy-100' : 'text-charcoal'
              }`}
            >
              {body}
            </p>
          )}
          {buttonLabel && (
            <div className="pt-2">
              <ActionButton
                href={buttonLink}
                label={buttonLabel}
                waHref={waHref}
                waConfigured={waConfigured}
                variant="primary"
              />
            </div>
          )}
        </div>
        {imageUrl && (
          <div className="overflow-hidden rounded-2xl border border-navy-100 shadow-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt={str(c, 'image_alt', str(c, 'heading', section.title))}
              loading="lazy"
              decoding="async"
              className="h-72 w-full object-cover lg:h-80"
            />
          </div>
        )}
      </div>
    </SectionShell>
  );
}
