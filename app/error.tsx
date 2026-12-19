'use client';

import Link from 'next/link';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-offwhite px-4 py-20 text-center">
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-gold-100 text-gold-700">
        <AlertTriangle className="h-7 w-7" />
      </span>
      <h1 className="mt-5 text-3xl font-semibold text-navy-700">Something went wrong</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        We encountered an unexpected issue loading this page. Please try refreshing or return to the
        PENTA homepage.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <RectangleButtons
          variant="launch-button"
          mode="dark"
          tone="navy"
          size="md"
          type="button"
          onClick={() => reset()}
          leadingIcon={<RotateCcw className="h-4 w-4" />}
        >
          Try Again
        </RectangleButtons>
        <Link
          href="/"
          className="inline-flex items-center rounded-full border border-navy-200 bg-white px-6 py-2.5 text-sm font-semibold text-navy-700 transition hover:bg-navy-50"
        >
          Go to Homepage
        </Link>
      </div>
    </div>
  );
}
