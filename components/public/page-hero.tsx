import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  imageUrl?: string;
  badge?: string;
  actions?: React.ReactNode;
}

export function PageHero({
  eyebrow = 'PENTA Foreign Education',
  title,
  subtitle,
  breadcrumbs,
  imageUrl,
  badge,
  actions,
}: PageHeroProps) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-700 pb-14 pt-[112px] text-white lg:pb-20 lg:pt-[144px]">
      {imageUrl && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-navy-900/75" aria-hidden="true" />
        </>
      )}
      {!imageUrl && (
        <div
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,rgba(217,164,65,0.18),transparent_48%)]"
          aria-hidden="true"
        />
      )}

      <div className="container-penta">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-navy-200">
              {breadcrumbs.map((b, i) => (
                <li key={`${b.label}-${i}`} className="inline-flex items-center gap-1.5">
                  {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-navy-300" aria-hidden="true" />}
                  {b.href ? (
                    <Link href={b.href} className="transition hover:text-gold-400">
                      {b.label}
                    </Link>
                  ) : (
                    <span className="text-white">{b.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
              {eyebrow}
            </p>
            {badge && (
              <span className="rounded-full bg-gold-500/20 px-3 py-0.5 text-xs font-semibold text-gold-300 ring-1 ring-gold-400/30">
                {badge}
              </span>
            )}
          </div>
          <h1 className="mt-3 text-balance text-3xl font-semibold text-white sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-4 text-base leading-relaxed text-navy-100 sm:text-lg">
              {subtitle}
            </p>
          )}
          {actions && <div className="mt-7 flex flex-wrap gap-3">{actions}</div>}
        </div>
      </div>
    </section>
  );
}
