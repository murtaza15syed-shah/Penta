'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HorizontalScrollStripProps {
  children: React.ReactNode;
  ariaLabel: string;
  tone?: 'light' | 'white' | 'navy';
  className?: string;
}

export function HorizontalScrollStrip({
  children,
  ariaLabel,
  tone = 'light',
  className = '',
}: HorizontalScrollStripProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef({
    isDown: false,
    startX: 0,
    startScrollLeft: 0,
    dragged: false,
  });

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hasOverflow, setHasOverflow] = useState(false);

  const syncScrollState = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const overflow = maxScroll > 4;
    setHasOverflow(overflow);
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < maxScroll - 4);
    setProgress(overflow ? Math.min(1, Math.max(0, el.scrollLeft / maxScroll)) : 0);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    syncScrollState();

    const onScroll = () => syncScrollState();
    el.addEventListener('scroll', onScroll, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => syncScrollState());
      ro.observe(el);
    }
    window.addEventListener('resize', syncScrollState);

    return () => {
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', syncScrollState);
      ro?.disconnect();
    };
  }, [syncScrollState, children]);

  function scrollByDirection(dir: -1 | 1) {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  }

  function handleMouseDown(e: React.MouseEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el) return;
    dragStateRef.current = {
      isDown: true,
      startX: e.pageX,
      startScrollLeft: el.scrollLeft,
      dragged: false,
    };
  }

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const state = dragStateRef.current;
    if (!state.isDown) return;
    const el = scrollerRef.current;
    if (!el) return;
    const dx = e.pageX - state.startX;
    if (Math.abs(dx) > 6) {
      state.dragged = true;
    }
    if (state.dragged) {
      e.preventDefault();
      el.style.scrollBehavior = 'auto';
      el.scrollLeft = state.startScrollLeft - dx;
    }
  }

  function endDrag() {
    const el = scrollerRef.current;
    if (el) {
      el.style.scrollBehavior = '';
    }
    dragStateRef.current.isDown = false;
    window.setTimeout(() => {
      dragStateRef.current.dragged = false;
    }, 0);
  }

  function handleClickCapture(e: React.MouseEvent<HTMLDivElement>) {
    if (dragStateRef.current.dragged) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  const isNavy = tone === 'navy';
  const arrowBtnCls = isNavy
    ? 'border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-gold-300'
    : 'border-navy-200/80 bg-white/75 text-navy-700 hover:border-gold-400 hover:bg-white hover:text-navy-900';

  return (
    <div className={`relative ${className}`}>
      {hasOverflow && (
        <div className="mb-4 flex items-center justify-end gap-2">
          <span
            className={`mr-auto text-xs font-medium ${
              isNavy ? 'text-navy-200' : 'text-muted-foreground'
            }`}
          >
            Swipe or scroll horizontally to explore all
          </span>
          <button
            type="button"
            onClick={() => scrollByDirection(-1)}
            disabled={!canScrollLeft}
            aria-label={`Scroll ${ariaLabel} left`}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border shadow-sm backdrop-blur-md transition disabled:cursor-not-allowed disabled:opacity-35 ${arrowBtnCls}`}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByDirection(1)}
            disabled={!canScrollRight}
            aria-label={`Scroll ${ariaLabel} right`}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border shadow-sm backdrop-blur-md transition disabled:cursor-not-allowed disabled:opacity-35 ${arrowBtnCls}`}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div
        ref={scrollerRef}
        role="region"
        aria-label={ariaLabel}
        tabIndex={0}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={endDrag}
        onMouseLeave={endDrag}
        onClickCapture={handleClickCapture}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            scrollByDirection(1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            scrollByDirection(-1);
          }
        }}
        className="penta-scroll-strip -mx-1 -my-3 flex flex-nowrap items-stretch gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory px-1 py-3 cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:rounded-2xl"
      >
        {children}
      </div>

      {hasOverflow && (
        <div className="mt-4 flex items-center justify-center">
          <div
            aria-hidden="true"
            className={`h-1.5 w-36 overflow-hidden rounded-full ${
              isNavy ? 'bg-white/15' : 'bg-navy-100'
            }`}
          >
            <div
              className="h-full rounded-full bg-gold-500 transition-transform duration-150"
              style={{
                width: '36%',
                transform: `translateX(${Math.round(progress * 178)}%)`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default HorizontalScrollStrip;
