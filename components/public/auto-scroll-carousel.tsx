import React from 'react';

interface AutoScrollCarouselProps {
  items: React.ReactNode[];
  speedSeconds?: number;
  enabled?: boolean;
  ariaLabel: string;
  tone?: 'light' | 'white' | 'navy';
  fallbackGridClassName?: string;
}

export function clampRotationSpeed(value: unknown, fallback = 28): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(90, Math.max(8, Math.round(n)));
}

export function AutoScrollCarousel({
  items,
  speedSeconds = 28,
  enabled = true,
  ariaLabel,
  tone = 'white',
  fallbackGridClassName = 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3',
}: AutoScrollCarouselProps) {
  if (!enabled || items.length <= 1) {
    return <div className={fallbackGridClassName}>{items}</div>;
  }

  const duration = clampRotationSpeed(speedSeconds, 28);
  const isNavy = tone === 'navy';

  const edgeGradient =
    tone === 'navy'
      ? 'from-navy-700'
      : tone === 'light'
        ? 'from-offwhite'
        : 'from-white';

  return (
    <div className="relative" role="region" aria-label={ariaLabel}>
      <p
        className={`mb-3 text-xs font-medium ${
          isNavy ? 'text-navy-200' : 'text-muted-foreground'
        }`}
      >
        Hover any card to pause
      </p>

      <div className="penta-marquee-wrap relative overflow-hidden py-4 -my-4">
        {/* Soft left & right edge fades */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r ${edgeGradient} to-transparent sm:w-14`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l ${edgeGradient} to-transparent sm:w-14`}
        />

        <div
          className="penta-marquee-track flex w-max items-stretch"
          style={{ ['--marquee-duration' as string]: `${duration}s` }}
        >
          <div className="flex shrink-0 items-stretch gap-5 pr-5">
            {items.map((node, idx) => (
              <div key={`a-${idx}`} className="flex shrink-0 items-stretch">
                {node}
              </div>
            ))}
          </div>
          <div className="flex shrink-0 items-stretch gap-5 pr-5" aria-hidden="true">
            {items.map((node, idx) => (
              <div key={`b-${idx}`} className="flex shrink-0 items-stretch">
                {node}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AutoScrollCarousel;
