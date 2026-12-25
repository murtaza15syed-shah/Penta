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
  InteractiveWhyCard,
} from '@/components/public/interactive-icon-badge';
import { HorizontalScrollStrip } from '@/components/public/horizontal-scroll-strip';
import { AutoScrollCarousel } from '@/components/public/auto-scroll-carousel';
import { ServicesShowcase } from '@/components/public/services-showcase';
import { UniversitiesShowcase } from '@/components/public/universities-showcase';
import { CoursesShowcase } from '@/components/public/courses-showcase';
import { ScholarshipsShowcase } from '@/components/public/scholarships-showcase';
import { AiCornerShowcase } from '@/components/public/ai-corner-showcase';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { optimizeImageUrl } from '@/lib/course-images';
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
          src={optimizeImageUrl(imageUrl, 1400)}
          alt="International students on a university campus"
          fetchPriority="high"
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
        <HorizontalScrollStrip ariaLabel="Study Destinations" tone={tone}>
          {destinations.map((d) => (
            <InteractiveDestinationCard
              key={d.id}
              href={`/destinations/${d.slug}`}
              className="flex w-[265px] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-navy-100 bg-white shadow-sm hover:border-gold-300 sm:w-[285px] lg:w-[295px]"
            >
              <div className="relative h-40 w-full overflow-hidden bg-navy-800">
                {d.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={optimizeImageUrl(d.image_url, 640)}
                    alt={`Study in ${d.name}`}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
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
        </HorizontalScrollStrip>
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
  const autoScrollEnabled = c.auto_scroll_enabled !== false;
  const rawSpeed = typeof c.auto_scroll_speed === 'number' ? c.auto_scroll_speed : Number(c.auto_scroll_speed);
  const speedSeconds = Number.isFinite(rawSpeed) && rawSpeed > 0 ? rawSpeed : 28;

  return (
    <SectionShell
      sectionKey={section.section_key}
      heading={str(c, 'heading')}
      subtext={str(c, 'subtext')}
      tone={tone}
    >
      <AutoScrollCarousel
        ariaLabel="Why Choose PENTA"
        tone={tone}
        enabled={autoScrollEnabled}
        speedSeconds={speedSeconds}
        fallbackGridClassName="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        items={items.map((item, idx) => (
          <InteractiveWhyCard
            key={`${item.title}-${idx}`}
            icon={item.icon || 'compass'}
            title={item.title}
            description={item.description}
            className={
              autoScrollEnabled
                ? 'flex w-[285px] flex-col sm:w-[320px] lg:w-[345px]'
                : ''
            }
          />
        ))}
      />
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
    content?: Record<string, unknown>;
  }[];
}) {
  const c = section.content;
  const tone = resolveTone(section, 'light');
  const linkLabel = str(c, 'link_label', 'View All Services');
  const linkHref = str(c, 'link_href', '/services');

  return (
    <SectionShell
      sectionKey={section.section_key}
      heading={str(c, 'heading')}
      subtext={str(c, 'subtext')}
      tone={tone}
    >
      <ServicesShowcase
        services={services}
        tone={tone}
        allServicesHref={linkHref || '/services'}
        allServicesLabel={linkLabel || 'View All Services'}
        showAllServicesLink={Boolean(linkLabel && linkHref)}
      />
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
    image_url?: string;
    city?: string;
    study_fields?: string[];
    website_url?: string;
    destination?: { name: string; slug?: string; flag_emoji: string } | null;
  }[];
  settings: SiteSettings;
}) {
  const c = section.content;
  const tone = resolveTone(section, 'white');
  const showcaseItems = universities.slice(0, 4).map((u) => {
    const uniWa = buildWhatsAppLink(settings, WHATSAPP_MESSAGES.university(u.name));
    return {
      ...u,
      waHref: uniWa.href,
      waConfigured: uniWa.configured,
    };
  });

  const exploreLabel = str(c, 'link_label', 'Explore More Universities');
  const exploreHref = str(c, 'link_href', '/universities');

  return (
    <SectionShell
      sectionKey={section.section_key}
      heading={str(c, 'heading')}
      subtext={str(c, 'subtext')}
      tone={tone}
    >
      <UniversitiesShowcase universities={showcaseItems} tone={tone} />
      {str(c, 'note') && (
        <p
          className={`mt-6 text-center text-xs ${
            tone === 'navy' ? 'text-navy-200' : 'text-muted-foreground'
          }`}
        >
          {str(c, 'note')}
        </p>
      )}
      <div className="mt-9 flex justify-center">
        <RectangleButtons
          variant="launch-button"
          mode="dark"
          tone={tone === 'navy' ? 'gold' : 'navy'}
          size="md"
          href={exploreHref || '/universities'}
          trailingIcon={<ArrowRight className="h-4 w-4" />}
        >
          {exploreLabel || 'Explore More'}
        </RectangleButtons>
      </div>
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
    field?: string;
    study_level?: string;
    duration?: string;
    description: string;
    icon?: string;
    content?: Record<string, unknown>;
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
      <CoursesShowcase courses={courses} tone={tone} />
      {str(c, 'link_label') && str(c, 'link_href') && (
        <div className="mt-9 flex justify-center">
          <RectangleButtons
            variant="launch-button"
            mode="dark"
            tone={tone === 'navy' ? 'gold' : 'navy'}
            size="md"
            href={str(c, 'link_href')}
            trailingIcon={<ArrowRight className="h-4 w-4" />}
          >
            {str(c, 'link_label')}
          </RectangleButtons>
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
    funding?: string;
    funding_type?: string;
    study_level?: string;
    deadline: string | null;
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
      <ScholarshipsShowcase
        scholarships={scholarships}
        tone={tone}
        linkHref={str(c, 'link_href', '/scholarships')}
        linkLabel={str(c, 'link_label', 'Explore All Scholarships')}
      />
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
  const autoScrollEnabled = c.auto_scroll_enabled !== false;
  const rawSpeed = typeof c.auto_scroll_speed === 'number' ? c.auto_scroll_speed : Number(c.auto_scroll_speed);
  const speedSeconds = Number.isFinite(rawSpeed) && rawSpeed > 0 ? rawSpeed : 28;

  return (
    <SectionShell
      sectionKey={section.section_key}
      heading={str(c, 'heading')}
      subtext={str(c, 'subtext')}
      tone={tone}
    >
      <AutoScrollCarousel
        ariaLabel="How It Works"
        tone={tone}
        enabled={autoScrollEnabled}
        speedSeconds={speedSeconds}
        fallbackGridClassName="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        items={steps.map((step, i) => (
          <div
            key={`${step.title}-${i}`}
            className={`flex flex-col rounded-xl p-6 ${
              autoScrollEnabled ? 'w-[285px] sm:w-[320px] lg:w-[345px]' : ''
            } ${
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
          </div>
        ))}
      />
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
      <AiCornerShowcase
        items={items}
        tone={tone}
        showFullCornerLink
        showDisclaimerNote
      />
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
