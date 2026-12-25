'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { HorizontalScrollStrip } from '@/components/public/horizontal-scroll-strip';
import { DEFAULT_COURSE_IMAGE, getCourseImageUrl, optimizeImageUrl } from '@/lib/course-images';

export interface ShowcaseCourseItem {
  id: string;
  slug: string;
  name: string;
  field?: string;
  study_level?: string;
  duration?: string;
  description: string;
  content?: Record<string, unknown>;
}

interface CoursesShowcaseProps {
  courses: ShowcaseCourseItem[];
  tone?: 'light' | 'white' | 'navy';
}

export function CoursesShowcase({
  courses,
  tone = 'light',
}: CoursesShowcaseProps) {
  const [selectedField, setSelectedField] = useState<string>('All');
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  const fields = useMemo(() => {
    const unique = Array.from(
      new Set(
        courses
          .map((c) => c.field?.trim())
          .filter((f): f is string => Boolean(f))
      )
    );
    const ordered = [
      ...unique.filter((f) => f.toLowerCase() !== 'general'),
      ...unique.filter((f) => f.toLowerCase() === 'general'),
    ];
    return ordered.length > 1 ? ['All', ...ordered] : [];
  }, [courses]);

  const visibleCourses = useMemo(() => {
    if (selectedField === 'All') return courses;
    return courses.filter((c) => c.field?.trim() === selectedField);
  }, [courses, selectedField]);

  const isNavy = tone === 'navy';

  if (!courses || courses.length === 0) {
    return (
      <p
        className={`rounded-2xl border border-dashed p-10 text-center text-sm ${
          isNavy
            ? 'border-white/20 bg-white/5 text-navy-100'
            : 'border-navy-200 bg-white text-muted-foreground'
        }`}
      >
        Courses and programmes will appear here once published by PENTA.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {/* Minimal Hairline Discipline Filter Tabs */}
      {fields.length > 1 && (
        <div
          role="tablist"
          aria-label="Filter courses by subject area"
          className={`flex flex-wrap items-center gap-x-6 gap-y-2 border-b pb-3 ${
            isNavy ? 'border-white/15' : 'border-navy-200/70'
          }`}
        >
          {fields.map((field) => {
            const active = selectedField === field;
            return (
              <button
                key={field}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedField(field)}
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
                {field}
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

      {/* Horizontal Scrollable Full-Bleed Minimal Photo Cards (zero SVG icons) */}
      <HorizontalScrollStrip ariaLabel="Popular Courses" tone={tone}>
        {visibleCourses.map((course) => {
          const imgSrc = brokenIds[course.id]
            ? optimizeImageUrl(DEFAULT_COURSE_IMAGE, 640)
            : getCourseImageUrl(course, 640);

          return (
            <Link
              key={course.id}
              href={`/courses/${course.slug}`}
              className="group relative flex h-[340px] w-[268px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-2xl border border-navy-200/60 bg-navy-900 shadow-[0_14px_34px_-16px_rgba(10,29,51,0.45)] transition-all duration-500 hover:-translate-y-1.5 hover:border-gold-400/80 hover:shadow-[0_26px_54px_-18px_rgba(10,29,51,0.6)] sm:h-[365px] sm:w-[292px] lg:w-[302px]"
            >
              {/* Full-bleed Course Photograph with Kinetic Zoom */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imgSrc}
                alt={course.name}
                loading="lazy"
                decoding="async"
                draggable={false}
                onError={() =>
                  setBrokenIds((prev) =>
                    prev[course.id] ? prev : { ...prev, [course.id]: true }
                  )
                }
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />

              {/* Subtle Cinematic Navy Gradient Veil */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/45 to-navy-950/15 transition-opacity duration-500 group-hover:from-navy-950/95 group-hover:via-navy-950/55"
              />

              {/* Top Floating Minimal Meta Row */}
              <div className="relative z-10 flex items-center justify-between gap-2 p-5">
                {course.field ? (
                  <span className="rounded-full border border-white/25 bg-navy-950/45 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-300 backdrop-blur-md">
                    {course.field}
                  </span>
                ) : (
                  <span />
                )}

                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-navy-950/40 text-sm font-medium leading-none text-white backdrop-blur-md transition-all duration-300 group-hover:border-gold-400 group-hover:bg-gold-500 group-hover:text-navy-950"
                >
                  ↗
                </span>
              </div>

              {/* Dynamic Sliding Editorial Footer */}
              <div className="relative z-10 p-5 pt-0">
                <span
                  aria-hidden="true"
                  className="mb-3 block h-[2px] w-8 rounded-full bg-gold-400 transition-all duration-500 group-hover:w-16"
                />

                <h3 className="font-heading text-xl font-semibold leading-snug tracking-tight text-white transition-colors group-hover:text-gold-200 sm:text-2xl">
                  {course.name}
                </h3>

                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-navy-100/90 sm:text-sm">
                  {course.description}
                </p>

                {/* Dynamic Hover Reveal Row (Duration + Explore CTA) */}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/15 pt-3 text-xs">
                  <span className="truncate text-[11px] font-medium text-white/75">
                    {course.duration || course.study_level || 'International Degree'}
                  </span>

                  <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-gold-300 transition-transform duration-300 group-hover:translate-x-1">
                    Explore →
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </HorizontalScrollStrip>
    </div>
  );
}

export default CoursesShowcase;
