import Link from 'next/link';
import { PublicLayout } from '@/components/public/public-layout';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';

export default function NotFound() {
  return (
    <PublicLayout>
      <section className="bg-offwhite py-20 lg:py-28">
        <div className="container-penta text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">
            Page Not Found
          </p>
          <h1 className="mt-3 text-4xl font-semibold text-navy-700 sm:text-5xl">
            We couldn&apos;t find that page
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-base text-muted-foreground">
            The page you are looking for may have been moved or is no longer published. Explore our
            study destinations, universities or speak with a PENTA consultant instead.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <RectangleButtons
              variant="launch-button"
              mode="dark"
              tone="navy"
              size="md"
              href="/"
            >
              Back to Homepage
            </RectangleButtons>
            <Link
              href="/destinations"
              className="rounded-full border border-navy-200 bg-white px-6 py-3 text-sm font-semibold text-navy-700 transition hover:bg-navy-50"
            >
              Explore Destinations
            </Link>
            <RectangleButtons
              variant="launch-button"
              mode="dark"
              hue={0}
              saturation={1}
              brightness={1}
              size="md"
              href="/contact"
            >
              Contact Us
            </RectangleButtons>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
