'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Calendar, GraduationCap } from 'lucide-react';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

export interface ShowcaseScholarshipItem {
  id: string;
  slug: string;
  title: string;
  country: string;
  university: string;
  funding?: string;
  funding_type?: string;
  study_level?: string;
  deadline: string | null;
}

interface ScholarshipsShowcaseProps {
  scholarships: ShowcaseScholarshipItem[];
  tone?: 'light' | 'white' | 'navy';
  linkHref?: string;
  linkLabel?: string;
}

function formatDeadline(deadline: string | null): {
  label: string;
  expired: boolean;
} {
  if (!deadline) {
    return { label: 'Official Cycle', expired: false };
  }
  const today = new Date().toISOString().slice(0, 10);
  const expired = deadline < today;
  const parsed = new Date(`${deadline}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { label: deadline, expired };
  }
  const formatted = parsed.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return { label: formatted, expired };
}

export function ScholarshipsShowcase({
  scholarships,
  tone = 'white',
  linkHref,
  linkLabel,
}: ScholarshipsShowcaseProps) {
  const [selectedCountry, setSelectedCountry] = useState<string>('All');
  const isNavy = tone === 'navy';

  const countries = useMemo(() => {
    const unique = Array.from(
      new Set(
        scholarships
          .map((s) => s.country?.trim())
          .filter((c): c is string => Boolean(c))
      )
    );
    return unique.length > 1 ? ['All', ...unique] : [];
  }, [scholarships]);

  const visible = useMemo(() => {
    const list =
      selectedCountry === 'All'
        ? scholarships
        : scholarships.filter((s) => s.country?.trim() === selectedCountry);
    return list.slice(0, 6);
  }, [scholarships, selectedCountry]);

  if (!scholarships || scholarships.length === 0) {
    return (
      <div
        className={`relative overflow-hidden rounded-3xl border px-6 py-12 text-center sm:px-10 ${
          isNavy
            ? 'border-white/15 bg-navy-800/60 text-white'
            : 'border-navy-100 bg-offwhite/70 text-charcoal'
        }`}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-[2px] w-12 rounded-full bg-gold-500"
        />
        <p
          className={`font-heading text-xl font-semibold ${
            isNavy ? 'text-white' : 'text-navy-800'
          }`}
        >
          Verified Scholarships Coming Soon
        </p>
        <p
          className={`mx-auto mt-2 max-w-lg text-sm leading-relaxed ${
            isNavy ? 'text-navy-200' : 'text-muted-foreground'
          }`}
        >
          Scholarship highlights will appear here once published by PENTA. Availability, funding and
          eligibility are always subject to official university requirements.
        </p>
        {linkLabel && linkHref && (
          <div className="mt-6 flex justify-center">
            <RectangleButtons
              variant="launch-button"
              mode="dark"
              tone={isNavy ? 'gold' : 'navy'}
              size="md"
              href={linkHref}
            >
              {linkLabel}
            </RectangleButtons>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Minimal Hairline Country Filter Tabs */}
      {countries.length > 1 && (
        <div
          role="tablist"
          aria-label="Filter scholarships by country"
          className={`flex flex-wrap items-center gap-x-6 gap-y-2 border-b pb-3 ${
            isNavy ? 'border-white/15' : 'border-navy-200/70'
          }`}
        >
          {countries.map((country) => {
            const active = selectedCountry === country;
            return (
              <button
                key={country}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCountry(country)}
                className={`penta-select-option relative pb-1.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? isNavy
                      ? 'text-gold-400'
                      : 'text-navy-800'
                    : isNavy
                      ? 'text-navy-200 hover:text-white'
                      : 'text-muted-foreground hover:text-navy-700'
                }`}
              >
                {country}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[13px] h-[2px] rounded-full bg-gold-500"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Editorial Fellowship Ledger */}
      <div
        className={`overflow-hidden rounded-3xl border ${
          isNavy
            ? 'border-white/15 bg-navy-800/65 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.5)]'
            : 'border-navy-100 bg-white shadow-[0_20px_50px_-32px_rgba(18,52,90,0.22)]'
        }`}
      >
        {/* Subtle Gold Top Hairline */}
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-transparent via-gold-500/80 to-transparent"
        />

        {/* Quiet Column Labels (Desktop) */}
        <div
          aria-hidden="true"
          className={`hidden grid-cols-12 items-center gap-4 border-b px-7 py-3 text-[10px] font-semibold uppercase tracking-[0.2em] lg:grid ${
            isNavy
              ? 'border-white/10 text-navy-300'
              : 'border-navy-100/80 bg-offwhite/60 text-navy-500'
          }`}
        >
          <span className="col-span-6">Award &amp; Institution</span>
          <span className="col-span-3">Funding &amp; Level</span>
          <span className="col-span-2">Deadline</span>
          <span className="col-span-1 text-right">Details</span>
        </div>

        <div
          className={`divide-y ${
            isNavy ? 'divide-white/10' : 'divide-navy-100/80'
          }`}
        >
          {visible.map((s, idx) => {
            const { label: deadlineLabel, expired } = formatDeadline(s.deadline);
            const fundingText = (s.funding || s.funding_type || '').trim();

            return (
              <Link
                key={s.id}
                href={`/scholarships/${s.slug}`}
                className={`group relative grid grid-cols-1 items-center gap-4 px-5 py-5 transition-colors duration-300 sm:px-7 sm:py-6 lg:grid-cols-12 ${
                  isNavy
                    ? 'hover:bg-white/[0.04]'
                    : 'hover:bg-offwhite/80'
                }`}
              >
                {/* Sliding Gold Left-Edge Accent Bar on Hover */}
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-[3px] origin-center scale-y-0 bg-gold-500 transition-transform duration-300 ease-out group-hover:scale-y-100"
                />

                {/* Award Title + Country + University */}
                <div className="flex items-start gap-4 lg:col-span-6">
                  <span
                    className={`mt-1 hidden font-mono text-xs font-semibold tabular-nums sm:inline-block ${
                      isNavy
                        ? 'text-gold-400/75 group-hover:text-gold-400'
                        : 'text-navy-300 group-hover:text-gold-600'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${
                          isNavy ? 'text-gold-400' : 'text-gold-700'
                        }`}
                      >
                        {s.country || 'International'}
                      </span>
                      {expired && (
                        <span className="rounded-full border border-red-300/60 bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-red-600 dark:text-red-300">
                          Deadline Passed
                        </span>
                      )}
                    </div>

                    <h3
                      className={`mt-1 font-heading text-lg font-semibold leading-snug tracking-tight transition-transform duration-300 group-hover:translate-x-1 sm:text-xl ${
                        isNavy
                          ? 'text-white group-hover:text-gold-300'
                          : 'text-navy-800 group-hover:text-navy-900'
                      }`}
                    >
                      {s.title}
                    </h3>

                    {s.university && (
                      <p
                        className={`mt-1 truncate text-xs sm:text-sm ${
                          isNavy ? 'text-navy-200' : 'text-muted-foreground'
                        }`}
                      >
                        {s.university}
                      </p>
                    )}
                  </div>
                </div>

                {/* Funding & Study Level */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pl-0 sm:pl-8 lg:col-span-3 lg:flex-col lg:items-start lg:gap-1 lg:pl-0">
                  {fundingText ? (
                    <span
                      className={`line-clamp-1 text-xs font-semibold sm:text-sm ${
                        isNavy ? 'text-white' : 'text-navy-800'
                      }`}
                    >
                      {fundingText}
                    </span>
                  ) : (
                    <span
                      className={`text-xs ${
                        isNavy ? 'text-navy-300' : 'text-muted-foreground'
                      }`}
                    >
                      See official funding terms
                    </span>
                  )}
                  {s.study_level && (
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] ${
                        isNavy ? 'text-navy-200' : 'text-muted-foreground'
                      }`}
                    >
                      <GraduationCap className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
                      {s.study_level}
                    </span>
                  )}
                </div>

                {/* Deadline */}
                <div className="flex items-center justify-between gap-3 sm:pl-8 lg:col-span-2 lg:pl-0">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium tabular-nums ${
                      expired
                        ? 'text-red-600'
                        : isNavy
                          ? 'text-navy-100'
                          : 'text-navy-700'
                    }`}
                  >
                    <Calendar
                      className={`h-3.5 w-3.5 ${
                        expired ? 'text-red-500' : 'text-gold-600'
                      }`}
                      aria-hidden="true"
                    />
                    {deadlineLabel}
                  </span>

                  {/* Mobile Compact Arrow */}
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-300 lg:hidden ${
                      isNavy
                        ? 'border-white/20 text-gold-400 group-hover:border-gold-400 group-hover:bg-gold-500 group-hover:text-navy-950'
                        : 'border-navy-200 text-navy-700 group-hover:border-navy-700 group-hover:bg-navy-700 group-hover:text-gold-400'
                    }`}
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>

                {/* Desktop Circular Seal Action */}
                <div className="hidden justify-end lg:col-span-1 lg:flex">
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 group-hover:scale-105 ${
                      isNavy
                        ? 'border-white/20 text-gold-400 group-hover:border-gold-400 group-hover:bg-gold-500 group-hover:text-navy-950'
                        : 'border-navy-200 text-navy-700 group-hover:border-navy-700 group-hover:bg-navy-700 group-hover:text-gold-400'
                    }`}
                  >
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Quiet Honesty Footnote + Centered Explore Button */}
      <div className="flex flex-col items-center gap-4 pt-2 text-center">
        <p
          className={`text-xs ${
            isNavy ? 'text-navy-200' : 'text-muted-foreground'
          }`}
        >
          Eligibility, funding amounts and deadlines are always governed by the official awarding
          institution.
        </p>

        {linkLabel && linkHref && (
          <RectangleButtons
            variant="launch-button"
            mode="dark"
            tone={isNavy ? 'gold' : 'navy'}
            size="md"
            href={linkHref}
          >
            {linkLabel}
          </RectangleButtons>
        )}
      </div>
    </div>
  );
}
