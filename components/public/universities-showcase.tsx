'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Building2,
  ExternalLink,
  MapPin,
  MessageCircle,
} from 'lucide-react';

export interface ShowcaseUniversityItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  logo_url?: string;
  image_url?: string;
  city?: string;
  study_fields?: string[];
  website_url?: string;
  destination?: { name: string; slug?: string; flag_emoji?: string } | null;
  waHref: string;
  waConfigured: boolean;
}

interface UniversitiesShowcaseProps {
  universities: ShowcaseUniversityItem[];
  tone?: 'light' | 'white' | 'navy';
}

function formatIndex(idx: number): string {
  return String(idx + 1).padStart(2, '0');
}

function getInitials(name: string): string {
  const words = name
    .replace(/\b(of|the|and|in|at|for)\b/gi, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'U';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function UniversitiesShowcase({
  universities,
  tone = 'white',
}: UniversitiesShowcaseProps) {
  const items = universities.slice(0, 4);
  const isNavy = tone === 'navy';

  if (items.length === 0) {
    return (
      <p
        className={`rounded-2xl border border-dashed p-10 text-center text-sm ${
          isNavy
            ? 'border-white/20 bg-white/5 text-navy-100'
            : 'border-navy-200 bg-white text-muted-foreground'
        }`}
      >
        Selected universities will appear here once added to the homepage by PENTA.
      </p>
    );
  }

  return (
    <div className="penta-scroll-strip -mx-1 -my-2 flex flex-nowrap items-stretch gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory px-1 py-2 lg:mx-0 lg:my-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0 lg:py-0">
      {items.map((u, idx) => {
        const location = [u.city, u.destination?.name].filter(Boolean).join(', ');
        return (
          <article
            key={u.id}
            className={`group relative flex w-[275px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1.5 lg:w-auto ${
              isNavy
                ? 'border-white/15 bg-navy-800/75 text-white hover:border-gold-400/75 hover:shadow-[0_24px_50px_-20px_rgba(0,0,0,0.55)]'
                : 'border-navy-100/90 bg-white text-charcoal shadow-sm hover:border-gold-400/80 hover:shadow-[0_22px_48px_-20px_rgba(18,52,90,0.22)]'
            }`}
          >
            {/* Top Minimal Architectural Campus / Crest Frame */}
            <Link
              href={`/universities/${u.slug}`}
              className="relative block aspect-[16/10] w-full overflow-hidden bg-navy-900"
              aria-label={`Explore ${u.name}`}
            >
              {u.image_url ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={u.image_url}
                    alt={`${u.name} campus`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/15 to-transparent" />
                </>
              ) : (
                <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0E2947] via-[#12345A] to-[#0A1D33]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-[0.12]"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
                      backgroundSize: '30px 30px',
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 border-l border-t border-gold-400/50"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-3.5 h-4 w-4 border-r border-t border-gold-400/50"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3.5 left-3.5 h-4 w-4 border-b border-l border-gold-400/50"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3.5 right-3.5 h-4 w-4 border-b border-r border-gold-400/50"
                  />
                  <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/95 p-2.5 shadow-lg transition-transform duration-300 group-hover:scale-105">
                    {u.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={u.logo_url}
                        alt={`${u.name} logo`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Building2 className="h-6 w-6 text-navy-700" aria-hidden="true" />
                    )}
                  </div>
                </div>
              )}

              {/* Subtle Editorial Index Number */}
              <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-navy-950/50 px-2.5 py-0.5 font-heading text-[11px] font-semibold tracking-wider text-gold-300 backdrop-blur-md">
                {formatIndex(idx)}
              </span>

              {/* Frosted Location Tag */}
              {location && (
                <span className="absolute bottom-3 left-3 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1 truncate rounded-full border border-white/20 bg-navy-950/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                  <MapPin className="h-3 w-3 shrink-0 text-gold-400" aria-hidden="true" />
                  <span className="truncate">{location}</span>
                </span>
              )}
            </Link>

            {u.website_url && (
              <a
                href={u.website_url}
                target="_blank"
                rel="noopener noreferrer"
                title="Official university website"
                aria-label={`Visit ${u.name} official website`}
                className="penta-select-option absolute right-3 top-3 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-navy-950/50 text-white/90 backdrop-blur-md transition hover:border-gold-400 hover:text-gold-300"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}

            {/* Minimal Editorial Body */}
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-start gap-2.5">
                {u.image_url && (
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border ${
                      isNavy ? 'border-white/15 bg-white/95' : 'border-navy-100 bg-white'
                    }`}
                  >
                    {u.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={u.logo_url}
                        alt={`${u.name} logo`}
                        loading="lazy"
                        decoding="async"
                        className="h-7 w-7 object-contain"
                      />
                    ) : (
                      <span className="font-heading text-[11px] font-bold text-navy-700">
                        {getInitials(u.name)}
                      </span>
                    )}
                  </div>
                )}
                <Link href={`/universities/${u.slug}`} className="min-w-0 flex-1">
                  <h3
                    className={`line-clamp-2 font-heading text-lg font-semibold leading-snug tracking-tight transition-colors ${
                      isNavy
                        ? 'text-white group-hover:text-gold-300'
                        : 'text-navy-800 group-hover:text-gold-700'
                    }`}
                  >
                    {u.name}
                  </h3>
                </Link>
              </div>

              <p
                className={`mt-2.5 flex-1 line-clamp-3 text-xs leading-relaxed sm:text-sm ${
                  isNavy ? 'text-navy-100' : 'text-muted-foreground'
                }`}
              >
                {u.description}
              </p>

              {u.study_fields && u.study_fields.length > 0 && (
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {u.study_fields.slice(0, 2).map((field) => (
                    <span
                      key={field}
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${
                        isNavy
                          ? 'border-white/15 bg-white/10 text-white/90'
                          : 'border-navy-100 bg-offwhite text-navy-700'
                      }`}
                    >
                      {field}
                    </span>
                  ))}
                </div>
              )}

              {/* Minimal Bottom Hairline Action Row */}
              <div
                className={`mt-4 flex items-center justify-between gap-2 border-t pt-3.5 ${
                  isNavy ? 'border-white/15' : 'border-navy-100'
                }`}
              >
                <Link
                  href={`/universities/${u.slug}`}
                  className={`inline-flex items-center gap-1 text-xs font-semibold transition-colors ${
                    isNavy
                      ? 'text-gold-300 hover:text-amber-200'
                      : 'text-navy-700 hover:text-gold-600'
                  }`}
                >
                  View Profile
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>

                {u.waConfigured && (
                  <a
                    href={u.waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Ask about ${u.name} on WhatsApp`}
                    title="Ask on WhatsApp"
                    className="inline-flex items-center gap-1 rounded-full bg-[#25D366]/15 px-2.5 py-1 text-[11px] font-semibold text-[#15803d] transition hover:bg-[#25D366] hover:text-white"
                  >
                    <MessageCircle className="h-3 w-3" aria-hidden="true" />
                    Enquire
                  </a>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default UniversitiesShowcase;
