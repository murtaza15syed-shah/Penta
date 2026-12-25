'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { Icon } from '@/components/public/icon';
import { HorizontalScrollStrip } from '@/components/public/horizontal-scroll-strip';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

export interface ShowcaseServiceItem {
  id: string;
  slug: string;
  title: string;
  icon: string;
  short_description: string;
  content?: Record<string, unknown>;
}

interface ServicesShowcaseProps {
  services: ShowcaseServiceItem[];
  tone?: 'light' | 'white' | 'navy';
  allServicesHref?: string;
  allServicesLabel?: string;
  showAllServicesLink?: boolean;
}

const AUTO_CYCLE_MS = 6000;

function formatStep(index: number): string {
  return String(index + 1).padStart(2, '0');
}

function extractHighlights(content?: Record<string, unknown>): string[] {
  if (!content) return [];
  if (Array.isArray(content.highlights)) {
    return content.highlights
      .filter((h): h is string => typeof h === 'string' && h.trim().length > 0)
      .slice(0, 3);
  }
  return [];
}

function extractDetailExcerpt(content?: Record<string, unknown>): string {
  if (!content) return '';
  const how = typeof content.how_we_help === 'string' ? content.how_we_help.trim() : '';
  const expect = typeof content.expect === 'string' ? content.expect.trim() : '';
  return how || expect || '';
}

export function ServicesShowcase({
  services,
  tone = 'light',
  allServicesHref = '/services',
  allServicesLabel = 'View All Services',
  showAllServicesLink = true,
}: ServicesShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [cycleTick, setCycleTick] = useState(0);
  const [shakingId, setShakingId] = useState<string | null>(null);
  const [spot, setSpot] = useState({ x: 68, y: 42 });

  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const safeIndex = services.length > 0 ? activeIndex % services.length : 0;
  const active = services[safeIndex];

  const selectService = useCallback((idx: number) => {
    setActiveIndex(idx);
    setCycleTick((t) => t + 1);
  }, []);

  const stepService = useCallback(
    (delta: number) => {
      if (services.length <= 1) return;
      setActiveIndex((curr) => (curr + delta + services.length) % services.length);
      setCycleTick((t) => t + 1);
    },
    [services.length]
  );

  // Respect prefers-reduced-motion and auto-cycle every 6s unless paused
  useEffect(() => {
    if (services.length <= 1 || isPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      setActiveIndex((curr) => (curr + 1) % services.length);
      setCycleTick((t) => t + 1);
    }, AUTO_CYCLE_MS);

    return () => window.clearTimeout(timer);
  }, [activeIndex, cycleTick, isPaused, services.length]);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const activeHighlights = useMemo(
    () => extractHighlights(active?.content),
    [active]
  );
  const activeDetail = useMemo(
    () => extractDetailExcerpt(active?.content),
    [active]
  );

  function handleStagePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse' || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({
      x: Math.min(100, Math.max(0, x)),
      y: Math.min(100, Math.max(0, y)),
    });
  }

  function triggerTouchShake(id: string) {
    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    setShakingId(null);
    requestAnimationFrame(() => {
      setShakingId(id);
      shakeTimerRef.current = setTimeout(() => setShakingId(null), 500);
    });
  }

  function handleCardHover(idx: number) {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      if (idx !== safeIndex) {
        selectService(idx);
      }
    }, 110);
  }

  function cancelCardHover() {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }

  if (!services || services.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-navy-200 bg-white p-10 text-center text-sm text-muted-foreground">
        PENTA consultancy services will appear here once published.
      </p>
    );
  }

  return (
    <div
      className={`space-y-7 ${isPaused ? 'penta-stage-paused' : ''}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
    >
      {/* ─── 1. DYNAMIC INTERACTIVE SPOTLIGHT STAGE ─── */}
      <div
        ref={stageRef}
        onPointerMove={handleStagePointerMove}
        className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-[#071628] via-[#12345A] to-[#0B223C] text-white shadow-[0_26px_70px_-20px_rgba(6,18,32,0.58)]"
      >
        {/* Cursor-tracking golden ambient spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            background: `radial-gradient(560px circle at ${spot.x}% ${spot.y}%, rgba(217, 164, 65, 0.24), rgba(42, 74, 112, 0.12) 45%, transparent 72%)`,
          }}
        />

        {/* Subtle architectural dot grid texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.65) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* Ambient floating sapphire & gold glow orbs */}
        <div
          aria-hidden="true"
          className="penta-float-slow pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-sky-400/10 blur-3xl"
        />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10">
          {/* Top Stage Control Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-gold-400/35 bg-white/10 px-3.5 py-1.5 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-gold-400" />
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-300">
                Stage {formatStep(safeIndex)} of {formatStep(services.length - 1)}
              </span>
              <span className="hidden text-[11px] text-white/60 sm:inline">
                • {isPaused ? 'Interactive Focus' : 'Live Journey Tour'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepService(-1)}
                aria-label="Previous service"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:border-gold-400/70 hover:bg-white/20 hover:text-gold-300"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => stepService(1)}
                aria-label="Next service"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:border-gold-400/70 hover:bg-white/20 hover:text-gold-300"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Main Split Spotlight Body */}
          <div className="mt-7 grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Editorial Content (animates smoothly on service switch) */}
            <div
              key={`${active.id}-${cycleTick}`}
              className="penta-service-reveal lg:col-span-7"
            >
              <div className="flex items-center gap-3 lg:hidden">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-200 via-amber-300 to-amber-500 text-navy-950 shadow-lg">
                  <Icon name={active.icon} className="h-6 w-6" />
                </span>
                <span className="text-xs font-semibold uppercase tracking-widest text-gold-300">
                  PENTA End-to-End Support
                </span>
              </div>

              <div className="hidden items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold-300 lg:inline-flex">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>PENTA End-to-End Guidance</span>
              </div>

              <h3 className="mt-3 font-heading text-2xl font-semibold tracking-tight text-white sm:text-3xl lg:text-4xl">
                {active.title}
              </h3>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-navy-100">
                {active.short_description}
              </p>

              {activeDetail && activeDetail !== active.short_description && (
                <p className="mt-3 max-w-2xl line-clamp-2 text-sm leading-relaxed text-white/75">
                  {activeDetail}
                </p>
              )}

              {activeHighlights.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {activeHighlights.map((item, i) => (
                    <li
                      key={`${item}-${i}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/95 backdrop-blur-md"
                    >
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0 text-gold-400"
                        aria-hidden="true"
                      />
                      <span className="line-clamp-1">{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <RectangleButtons
                  variant="launch-button"
                  mode="dark"
                  tone="gold"
                  size="md"
                  href={`/services/${active.slug}`}
                  trailingIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Explore {active.title}
                </RectangleButtons>

                {showAllServicesLink && (
                  <Link
                    href={allServicesHref}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:border-gold-400/60 hover:bg-white/20 hover:text-gold-300"
                  >
                    {allServicesLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>

            {/* Right Kinetic Orbital Emblem Stage (Desktop/Large visual centerpiece) */}
            <div className="relative hidden items-center justify-center lg:col-span-5 lg:flex">
              <div className="relative flex h-[280px] w-[280px] items-center justify-center">
                {/* Giant translucent step watermark */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute select-none font-heading text-[138px] font-bold leading-none text-white/[0.06]"
                >
                  {formatStep(safeIndex)}
                </span>

                {/* Outer dashed brass orbit ring */}
                <div
                  aria-hidden="true"
                  className="penta-orbit-cw absolute inset-0 rounded-full border border-dashed border-gold-400/35"
                >
                  <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-gold-400 shadow-[0_0_16px_rgba(217,164,65,0.95)]" />
                </div>

                {/* Middle counter-rotating precision arc */}
                <div
                  aria-hidden="true"
                  className="penta-orbit-ccw absolute inset-6 rounded-full border border-white/15 border-t-gold-300/75 border-r-gold-400/40"
                >
                  <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-white/90 shadow-[0_0_10px_rgba(255,255,255,0.9)]" />
                </div>

                {/* Inner luminous frosted halo */}
                <div
                  aria-hidden="true"
                  className="absolute inset-14 rounded-full bg-gradient-to-br from-gold-400/20 via-white/10 to-transparent ring-1 ring-white/20 backdrop-blur-md"
                />

                {/* Central floating sculptural icon medallion */}
                <div
                  key={`medallion-${active.id}`}
                  className="penta-float-slow penta-service-reveal relative z-10 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-b from-amber-200 via-amber-300 to-amber-500 text-navy-950 shadow-[0_0_0_1px_rgba(251,191,36,0.6),0_18px_40px_-8px_rgba(217,164,65,0.65)]"
                >
                  <Icon name={active.icon} className="h-11 w-11 stroke-[1.75]" />
                </div>

                {/* Interactive service step dots pinned cleanly beneath the orbital ring */}
                <div className="absolute -bottom-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-navy-950/60 px-3 py-1.5 backdrop-blur-md">
                  {services.map((s, idx) => {
                    const isCurrent = idx === safeIndex;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => selectService(idx)}
                        aria-label={`Preview ${s.title}`}
                        title={s.title}
                        className={`penta-select-option h-2 rounded-full transition-all duration-300 ${
                          isCurrent
                            ? 'w-7 bg-gold-400 shadow-[0_0_10px_rgba(217,164,65,0.8)]'
                            : 'w-2 bg-white/30 hover:bg-white/70'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Auto-Cycle Golden Progress Sweep */}
        <div
          aria-hidden="true"
          className="relative h-1 w-full overflow-hidden bg-white/10"
        >
          <div
            key={`progress-${safeIndex}-${cycleTick}`}
            className="penta-stage-progress h-full w-full bg-gradient-to-r from-amber-300 via-gold-400 to-amber-200"
            style={{ ['--stage-duration' as string]: `${AUTO_CYCLE_MS}ms` }}
          />
        </div>
      </div>

      {/* ─── 2. KINETIC HORIZONTAL SCROLLABLE SERVICE RAIL ─── */}
      <HorizontalScrollStrip ariaLabel="Our Services" tone={tone}>
        {services.map((s, idx) => {
          const isCurrent = idx === safeIndex;
          const isShaking = shakingId === s.id;
          return (
            <div
              key={s.id}
              role="button"
              tabIndex={0}
              aria-current={isCurrent ? 'step' : undefined}
              onClick={() => selectService(idx)}
              onMouseEnter={() => handleCardHover(idx)}
              onMouseLeave={cancelCardHover}
              onTouchStart={() => triggerTouchShake(s.id)}
              onPointerDown={(e) => {
                if (e.pointerType === 'touch') triggerTouchShake(s.id);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectService(idx);
                }
              }}
              className={`group relative flex w-[275px] shrink-0 snap-start cursor-pointer flex-col overflow-hidden rounded-2xl border p-6 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 sm:w-[305px] lg:w-[325px] ${
                isCurrent
                  ? 'border-gold-400/90 bg-gradient-to-br from-navy-800 via-navy-700 to-navy-900 text-white shadow-[0_20px_42px_-14px_rgba(10,29,51,0.52)] -translate-y-1'
                  : 'border-navy-100 bg-white/95 text-charcoal shadow-sm hover:-translate-y-1 hover:border-gold-400/80 hover:shadow-[0_18px_36px_-14px_rgba(18,52,90,0.2)]'
              }`}
            >
              {/* Active top gold shimmer rail */}
              {isCurrent && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-200 via-gold-400 to-amber-500"
                />
              )}

              {/* Subtle background step watermark */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute right-4 top-3 select-none font-heading text-4xl font-bold leading-none transition-colors ${
                  isCurrent ? 'text-white/10' : 'text-navy-900/[0.05] group-hover:text-gold-500/15'
                }`}
              >
                {formatStep(idx)}
              </span>

              <div className="flex items-center justify-between gap-2">
                <span
                  className={`penta-icon-badge inline-flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                    isCurrent
                      ? 'bg-gradient-to-b from-amber-200 via-amber-300 to-amber-500 text-navy-950 shadow-md'
                      : 'bg-navy-700 text-gold-400'
                  } ${isShaking ? 'animate-icon-shake' : ''}`}
                >
                  <Icon name={s.icon} className="h-5 w-5" />
                </span>

                {isCurrent && (
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-300 ring-1 ring-gold-400/30">
                    Active
                  </span>
                )}
              </div>

              <h3
                className={`mt-4 text-base font-semibold transition-colors ${
                  isCurrent
                    ? 'text-white'
                    : 'text-navy-700 group-hover:text-gold-600'
                }`}
              >
                {s.title}
              </h3>

              <p
                className={`mt-2 flex-1 line-clamp-3 text-sm leading-relaxed ${
                  isCurrent ? 'text-navy-100' : 'text-muted-foreground'
                }`}
              >
                {s.short_description}
              </p>

              <div
                className={`mt-4 flex items-center justify-between border-t pt-3.5 text-xs font-semibold transition-colors ${
                  isCurrent ? 'border-white/15' : 'border-navy-100'
                }`}
              >
                <Link
                  href={`/services/${s.slug}`}
                  onClick={(e) => e.stopPropagation()}
                  className={`inline-flex items-center gap-1 transition-colors ${
                    isCurrent
                      ? 'text-gold-300 hover:text-amber-200'
                      : 'text-navy-700 hover:text-gold-600'
                  }`}
                >
                  Open Service Guide
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
                <span
                  className={`text-[11px] font-medium ${
                    isCurrent ? 'text-white/60' : 'text-navy-400'
                  }`}
                >
                  {formatStep(idx)}/{formatStep(services.length - 1)}
                </span>
              </div>
            </div>
          );
        })}
      </HorizontalScrollStrip>
    </div>
  );
}

export default ServicesShowcase;
