'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import { TransparentSelect } from '@/components/ui/transparent-select';
import { HorizontalScrollStrip } from '@/components/public/horizontal-scroll-strip';
import {
  Search,
  ExternalLink,
  MessageCircle,
  MapPin,
  Calendar,
  Award,
  AlertCircle,
  ArrowRight,
  Building2,
  BookOpen,
} from 'lucide-react';
import type { Course, Destination, Scholarship, SiteSettings, University } from '@/lib/types';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/whatsapp';
import { getCourseImageUrl } from '@/lib/course-images';

/* ───────── Universities Directory Client Filter ───────── */

export function UniversitiesDirectory({
  universities,
  destinations,
  settings,
  initialDestination = '',
}: {
  universities: University[];
  destinations: Destination[];
  settings: SiteSettings;
  initialDestination?: string;
}) {
  const [search, setSearch] = useState('');
  const [destinationSlug, setDestinationSlug] = useState(initialDestination);
  const [fieldFilter, setFieldFilter] = useState('');

  const availableFields = useMemo(() => {
    const set = new Set<string>();
    universities.forEach((u) => (u.study_fields ?? []).forEach((f) => f && set.add(f)));
    return Array.from(set).sort();
  }, [universities]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return universities.filter((u) => {
      if (destinationSlug && u.destination?.slug !== destinationSlug) return false;
      if (fieldFilter && !(u.study_fields ?? []).includes(fieldFilter)) return false;
      if (q) {
        const hay = `${u.name} ${u.city || ''} ${u.description} ${u.destination?.name || ''} ${(u.study_fields ?? []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [universities, search, destinationSlug, fieldFilter]);

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search universities by name, city or subject…"
              aria-label="Search universities"
              className="h-10 w-full rounded-lg border border-input bg-offwhite pl-10 pr-3 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <TransparentSelect
              value={destinationSlug}
              onChange={(e) => setDestinationSlug(e.target.value)}
              aria-label="Filter by destination"
              className="h-10 w-full rounded-lg px-3 text-sm"
            >
              <option value="">All Destinations</option>
              {destinations.map((d) => (
                <option key={d.id} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </TransparentSelect>
          </div>
          <div className="md:col-span-3">
            <TransparentSelect
              value={fieldFilter}
              onChange={(e) => setFieldFilter(e.target.value)}
              aria-label="Filter by study field"
              className="h-10 w-full rounded-lg px-3 text-sm"
            >
              <option value="">All Study Fields</option>
              {availableFields.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </TransparentSelect>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-12 text-center">
          <Building2 className="mx-auto h-10 w-10 text-navy-300" />
          <h2 className="mt-4 text-xl font-semibold text-navy-700">
            {universities.length === 0
              ? 'University Directory Being Updated'
              : 'No matching universities found'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {universities.length === 0
              ? 'Verified university profiles will appear here once published in the PENTA Admin Dashboard. Contact our consultants for tailored university shortlisting.'
              : 'Try clearing your search or selecting a different destination filter.'}
          </p>
          {(search || destinationSlug || fieldFilter) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setDestinationSlug('');
                setFieldFilter('');
              }}
              className="mt-4 rounded-full border border-navy-200 px-5 py-2 text-sm font-semibold text-navy-700 hover:bg-navy-50"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((u) => {
            const wa = buildWhatsAppLink(settings, WHATSAPP_MESSAGES.university(u.name));
            return (
              <article
                key={u.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {u.image_url && (
                  <div className="h-40 w-full overflow-hidden bg-navy-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={u.image_url}
                      alt={u.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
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
                          <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-gold-700">
                            <span>{u.destination.name}</span>
                            {u.city && (
                              <>
                                <span>•</span>
                                <MapPin className="h-3 w-3" />
                                <span>{u.city}</span>
                              </>
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 flex-1 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {u.description}
                  </p>

                  {u.study_fields && u.study_fields.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {u.study_fields.slice(0, 3).map((f) => (
                        <span
                          key={f}
                          className="rounded-md bg-navy-50 px-2 py-0.5 text-xs text-navy-700"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-navy-50 pt-4">
                    <RectangleButtons
                      variant="launch-button"
                      mode="dark"
                      tone="navy"
                      size="sm"
                      href={`/universities/${u.slug}`}
                      trailingIcon={<ArrowRight className="h-3.5 w-3.5" />}
                    >
                      View Profile
                    </RectangleButtons>
                    {wa.configured && (
                      <a
                        href={wa.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-2 text-xs font-semibold text-white transition hover:brightness-95"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Enquire
                      </a>
                    )}
                    {u.website_url && (
                      <a
                        href={u.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-navy-600 hover:text-gold-600"
                      >
                        Official Site <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Note: University profiles are listed for student discovery and educational guidance. Listing
        an institution does not imply official representation or partnership unless verified and
        stated by PENTA.
      </p>
    </div>
  );
}

/* ───────── Courses Directory Client Filter ───────── */

export function CoursesDirectory({
  courses,
  settings,
}: {
  courses: Course[];
  settings: SiteSettings;
}) {
  const [search, setSearch] = useState('');
  const [field, setField] = useState('');
  const [level, setLevel] = useState('');

  const fields = useMemo(() => {
    const unique = Array.from(new Set(courses.map((c) => c.field).filter(Boolean))).sort();
    return [
      ...unique.filter((f) => f.trim().toLowerCase() !== 'general'),
      ...unique.filter((f) => f.trim().toLowerCase() === 'general'),
    ];
  }, [courses]);
  const levels = useMemo(
    () =>
      Array.from(
        new Set(courses.map((c) => c.study_level || 'All Levels').filter(Boolean))
      ).sort(),
    [courses]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      if (field && c.field !== field) return false;
      if (level && (c.study_level || 'All Levels') !== level) return false;
      if (q) {
        const hay = `${c.name} ${c.field} ${c.description} ${(c.destinations ?? []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [courses, search, field, level]);

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses or study fields (e.g. Computer Science, Business, AI)…"
              aria-label="Search courses"
              className="h-10 w-full rounded-lg border border-input bg-offwhite pl-10 pr-3 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <TransparentSelect
              value={field}
              onChange={(e) => setField(e.target.value)}
              aria-label="Filter by subject area"
              className="h-10 w-full rounded-lg px-3 text-sm"
            >
              <option value="">All Subject Areas</option>
              {fields.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </TransparentSelect>
          </div>
          <div className="md:col-span-3">
            <TransparentSelect
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              aria-label="Filter by study level"
              className="h-10 w-full rounded-lg px-3 text-sm"
            >
              <option value="">All Study Levels</option>
              {levels.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </TransparentSelect>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-12 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-navy-300" />
          <h2 className="mt-4 text-xl font-semibold text-navy-700">No matching courses found</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Try adjusting your search keywords or filters.
          </p>
        </div>
      ) : (
        <HorizontalScrollStrip ariaLabel="Courses and Programs" tone="light">
          {filtered.map((course) => {
            const wa = buildWhatsAppLink(settings, WHATSAPP_MESSAGES.course(course.name));
            const coverImg = getCourseImageUrl(course);
            return (
              <article
                key={course.id}
                className="group flex w-[285px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-gold-400/80 hover:shadow-[0_22px_48px_-20px_rgba(18,52,90,0.22)] sm:w-[320px] lg:w-[340px]"
              >
                <div className="relative h-44 w-full overflow-hidden bg-navy-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverImg}
                    alt={course.name}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/15 to-transparent" />
                  <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
                    {course.field && (
                      <span className="rounded-full border border-white/25 bg-navy-950/50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-300 backdrop-blur-md">
                        {course.field}
                      </span>
                    )}
                    {course.study_level && (
                      <span className="rounded-full border border-white/20 bg-white/15 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                        {course.study_level}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-heading text-xl font-semibold text-navy-700 group-hover:text-gold-700">
                    {course.name}
                  </h3>
                  {course.duration && (
                    <p className="mt-1 text-xs font-medium text-navy-500">
                      Typical duration: {course.duration}
                    </p>
                  )}
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {course.description}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-navy-50 pt-4">
                    <RectangleButtons
                      variant="launch-button"
                      mode="dark"
                      tone="navy"
                      size="sm"
                      href={`/courses/${course.slug}`}
                    >
                      Course Details
                    </RectangleButtons>
                    {wa.configured ? (
                      <a
                        href={wa.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center rounded-full bg-[#25D366] px-3.5 py-2 text-xs font-semibold text-white transition hover:brightness-95"
                      >
                        Ask on WhatsApp
                      </a>
                    ) : (
                      <Link
                        href="/contact"
                        className="inline-flex items-center rounded-full border border-navy-200 px-3.5 py-2 text-xs font-semibold text-navy-700 hover:bg-navy-50"
                      >
                        Enquire
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </HorizontalScrollStrip>
      )}
    </div>
  );
}

/* ───────── Scholarships Directory Client Filter ───────── */

export function ScholarshipsDirectory({
  scholarships,
  settings,
}: {
  scholarships: Scholarship[];
  settings: SiteSettings;
}) {
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('');
  const [fundingType, setFundingType] = useState('');
  const [hideExpired, setHideExpired] = useState(false);

  const today = new Date().toISOString().slice(0, 10);

  const countries = useMemo(
    () => Array.from(new Set(scholarships.map((s) => s.country).filter(Boolean))).sort(),
    [scholarships]
  );
  const fundingTypes = useMemo(
    () =>
      Array.from(
        new Set(scholarships.map((s) => s.funding_type || '').filter(Boolean))
      ).sort(),
    [scholarships]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scholarships.filter((s) => {
      const expired = Boolean(s.deadline && s.deadline < today);
      if (hideExpired && expired) return false;
      if (country && s.country !== country) return false;
      if (fundingType && s.funding_type !== fundingType) return false;
      if (q) {
        const hay = `${s.title} ${s.country} ${s.university} ${s.description} ${s.eligibility} ${s.funding}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [scholarships, search, country, fundingType, hideExpired, today]);

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search scholarships by name, university or eligibility…"
              aria-label="Search scholarships"
              className="h-10 w-full rounded-lg border border-input bg-offwhite pl-10 pr-3 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <TransparentSelect
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              aria-label="Filter by country"
              className="h-10 w-full rounded-lg px-3 text-sm"
            >
              <option value="">All Countries</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </TransparentSelect>
          </div>
          <div className="md:col-span-2">
            <TransparentSelect
              value={fundingType}
              onChange={(e) => setFundingType(e.target.value)}
              aria-label="Filter by funding type"
              className="h-10 w-full rounded-lg px-3 text-sm"
            >
              <option value="">All Funding</option>
              {fundingTypes.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </TransparentSelect>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-charcoal md:col-span-2">
            <input
              type="checkbox"
              checked={hideExpired}
              onChange={(e) => setHideExpired(e.target.checked)}
              className="h-4 w-4 rounded border-navy-300 text-navy-700"
            />
            Hide expired
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-12 text-center">
          <Award className="mx-auto h-10 w-10 text-navy-300" />
          <h2 className="mt-4 text-xl font-semibold text-navy-700">
            {scholarships.length === 0
              ? 'Verified Scholarships Coming Soon'
              : 'No matching scholarships found'}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
            {scholarships.length === 0
              ? 'PENTA only publishes verified scholarship listings and never fabricates deadlines or funding amounts. Speak with a consultant to discuss current official scholarship opportunities for your intake.'
              : 'Try adjusting your search or clearing active filters.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((s) => {
            const expired = Boolean(s.deadline && s.deadline < today);
            const wa = buildWhatsAppLink(settings, WHATSAPP_MESSAGES.scholarship(s.title));
            return (
              <article
                key={s.id}
                className={`flex flex-col rounded-2xl border bg-white p-6 shadow-sm transition hover:shadow-lg ${
                  expired ? 'border-red-200 bg-red-50/20' : 'border-navy-100'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  {s.country && (
                    <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-700">
                      {s.country}
                    </span>
                  )}
                  {s.funding_type && (
                    <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-semibold text-gold-700">
                      {s.funding_type}
                    </span>
                  )}
                  {expired && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Deadline Passed
                    </span>
                  )}
                </div>

                <h3 className="mt-3 text-xl font-semibold text-navy-700">{s.title}</h3>
                {s.university && (
                  <p className="mt-1 text-sm font-medium text-gold-700">{s.university}</p>
                )}

                <p className="mt-3 flex-1 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                  {s.description}
                </p>

                <dl className="mt-4 grid gap-2 rounded-xl bg-offwhite p-3.5 text-xs sm:grid-cols-2">
                  {s.funding && (
                    <div>
                      <dt className="font-semibold text-navy-700">Funding</dt>
                      <dd className="mt-0.5 text-muted-foreground">{s.funding}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="flex items-center gap-1 font-semibold text-navy-700">
                      <Calendar className="h-3.5 w-3.5" /> Deadline
                    </dt>
                    <dd className={`mt-0.5 ${expired ? 'font-semibold text-red-700' : 'text-muted-foreground'}`}>
                      {s.deadline
                        ? `${s.deadline}${expired ? ' (Expired)' : ''}`
                        : 'Check official website'}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-navy-50 pt-4">
                  <RectangleButtons
                    variant="launch-button"
                    mode="dark"
                    tone="navy"
                    size="sm"
                    href={`/scholarships/${s.slug}`}
                    trailingIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  >
                    Full Details
                  </RectangleButtons>
                  {wa.configured && (
                    <a
                      href={wa.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-2 text-xs font-semibold text-white transition hover:brightness-95"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Guidance
                    </a>
                  )}
                  {s.official_link && (
                    <a
                      href={s.official_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-navy-600 hover:text-gold-600"
                    >
                      Official Link <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
