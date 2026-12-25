'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ChevronDown, Phone, MessageCircle } from 'lucide-react';
import { Logo } from './logo';
import { TickerBar } from './ticker-bar';
import { RectangleButtons } from '@/components/effects/rectangle-buttons/RectangleButtons';
import type { SiteSettings, TickerConfig } from '@/lib/types';
import { buildWhatsAppLink } from '@/lib/whatsapp';

interface NavDestination {
  name: string;
  slug: string;
}

interface NavService {
  title: string;
  slug: string;
}

interface HeaderProps {
  settings: SiteSettings;
  destinations?: NavDestination[];
  services?: NavService[];
  whatsAppMessage?: string;
  overlayHero?: boolean;
  ticker?: TickerConfig | null;
}

type DropdownKey = 'services' | 'destinations' | null;

export function Header({
  settings,
  destinations = [],
  services = [],
  whatsAppMessage,
  overlayHero = true,
  ticker = null,
}: HeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [mobileSubmenu, setMobileSubmenu] = useState<DropdownKey>(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);

  const wa = buildWhatsAppLink(settings, whatsAppMessage);
  const displayPhone = settings.whatsapp_number?.trim() || settings.contact_phone?.trim() || '';
  const phoneHref = settings.whatsapp_number?.trim()
    ? wa.href
    : settings.contact_phone?.trim()
      ? `tel:${settings.contact_phone.replace(/\s+/g, '')}`
      : '';
  const isPhoneWhatsApp = Boolean(settings.whatsapp_number?.trim());

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || Boolean(pathname?.startsWith(`${href}/`));
  };

  // Close menus on route navigation
  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
    setMobileSubmenu(null);
  }, [pathname]);

  // Subtle elevation on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock body scroll while mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  // Close desktop dropdown on outside click or Escape key
  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const navLinkClass = (active: boolean) =>
    `penta-pc-pop-nav inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1.5 text-[12px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 2xl:px-3 2xl:text-[13.5px] ${active
      ? 'bg-white/15 font-semibold text-gold-300'
      : 'text-white/95 hover:bg-white/10 hover:text-gold-300'
    }`;

  return (
    <>
      <header
        className={`relative z-10 flex flex-col gap-0 transition-all duration-300 ${scrolled || !overlayHero
          ? 'bg-navy-900/75 shadow-lg backdrop-blur-xl'
          : 'bg-navy-950/20 backdrop-blur-md'
          }`}
      >
        {ticker && <TickerBar config={ticker} integrated />}
        <div
          className={`mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 xl:px-6 2xl:px-8 ${ticker ? 'h-[64px] lg:h-[72px]' : 'h-[72px] lg:h-[80px]'
            }`}
        >
          {/* LEFT — PENTA LOGO */}
          <Link
            href="/"
            aria-label={`${settings.company_name} home`}
            className="shrink-0 rounded-lg py-1 pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900"
            onClick={() => setMobileOpen(false)}
          >
            <Logo variant="white" logoUrl={settings.logo_url} companyName={settings.company_name} />
          </Link>

          {/* CENTRE — FROSTED GLASS PILL NAVIGATION (Desktop) */}
          <div ref={navRef} className="hidden min-w-0 flex-1 justify-center xl:flex">
            <nav
              aria-label="Main navigation"
              className="inline-flex items-center gap-0.5 rounded-full border border-white/20 bg-white/10 px-2 py-1.5 shadow-[0_8px_28px_rgba(6,18,32,0.18)] backdrop-blur-lg 2xl:gap-1 2xl:px-3"
            >
                {/* 1. Home */}
                <Link
                  href="/"
                  aria-current={isActive('/') ? 'page' : undefined}
                  className={navLinkClass(isActive('/'))}
                  onMouseEnter={() => setOpenDropdown(null)}
                >
                  Home
                </Link>

                {/* 2. About Us */}
                <Link
                  href="/about"
                  aria-current={isActive('/about') ? 'page' : undefined}
                  className={navLinkClass(isActive('/about'))}
                  onMouseEnter={() => setOpenDropdown(null)}
                >
                  About Us
                </Link>

                {/* 3. Services (Dropdown) */}
                <div
                  className="relative"
                  onMouseEnter={() => setOpenDropdown('services')}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    aria-expanded={openDropdown === 'services'}
                    aria-haspopup="menu"
                    onClick={() =>
                      setOpenDropdown((curr) => (curr === 'services' ? null : 'services'))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setOpenDropdown('services');
                      }
                    }}
                    className={navLinkClass(isActive('/services'))}
                  >
                    <span>Services</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${openDropdown === 'services' ? 'rotate-180 text-gold-400' : ''
                        }`}
                      aria-hidden="true"
                    />
                  </button>

                  {openDropdown === 'services' && (
                    <div className="absolute left-0 top-full z-50 pt-2.5">
                      <div
                        role="menu"
                        aria-label="PENTA Services"
                        className="w-[270px] overflow-hidden rounded-2xl bg-navy-950/50 p-1.5 shadow-[0_16px_40px_rgba(6,18,32,0.35)] ring-1 ring-white/20 backdrop-blur-xl"
                      >
                        {services.map((service) => {
                          const href = `/services/${service.slug}`;
                          const active = pathname === href;
                          return (
                            <Link
                              key={service.slug}
                              href={href}
                              role="menuitem"
                              onClick={() => setOpenDropdown(null)}
                              className={`block rounded-xl px-3.5 py-2 text-sm transition-colors ${active
                                ? 'bg-white/15 font-semibold text-gold-300'
                                : 'text-white/95 hover:bg-white/15 hover:text-gold-300'
                                }`}
                            >
                              {service.title}
                            </Link>
                          );
                        })}
                        <div className="mt-1 border-t border-white/15 pt-1">
                          <Link
                            href="/services"
                            role="menuitem"
                            onClick={() => setOpenDropdown(null)}
                            className="block rounded-xl px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-gold-400 transition-colors hover:bg-white/15 hover:text-gold-300"
                          >
                            View All Services →
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 4. Study Destinations (Dropdown) */}
                <div
                  className="relative"
                  onMouseEnter={() => setOpenDropdown('destinations')}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    aria-expanded={openDropdown === 'destinations'}
                    aria-haspopup="menu"
                    onClick={() =>
                      setOpenDropdown((curr) =>
                        curr === 'destinations' ? null : 'destinations'
                      )
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setOpenDropdown('destinations');
                      }
                    }}
                    className={navLinkClass(isActive('/destinations'))}
                  >
                    <span>Study Destinations</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${openDropdown === 'destinations' ? 'rotate-180 text-gold-400' : ''
                        }`}
                      aria-hidden="true"
                    />
                  </button>

                  {openDropdown === 'destinations' && (
                    <div className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2.5">
                      <div
                        role="menu"
                        aria-label="Study Destinations"
                        className="w-[340px] overflow-hidden rounded-2xl bg-navy-950/50 p-2 shadow-[0_16px_40px_rgba(6,18,32,0.35)] ring-1 ring-white/20 backdrop-blur-xl"
                      >
                        <div className="grid grid-cols-2 gap-0.5">
                          {destinations.map((dest) => {
                            const href = `/destinations/${dest.slug}`;
                            const active = pathname === href;
                            return (
                              <Link
                                key={dest.slug}
                                href={href}
                                role="menuitem"
                                onClick={() => setOpenDropdown(null)}
                                className={`rounded-xl px-3 py-2 text-sm transition-colors ${active
                                  ? 'bg-white/15 font-semibold text-gold-300'
                                  : 'text-white/95 hover:bg-white/15 hover:text-gold-300'
                                  }`}
                              >
                                {dest.name}
                              </Link>
                            );
                          })}
                        </div>
                        <div className="mt-1.5 border-t border-white/15 pt-1.5">
                          <Link
                            href="/destinations"
                            role="menuitem"
                            onClick={() => setOpenDropdown(null)}
                            className="block rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gold-400 transition-colors hover:bg-white/15 hover:text-gold-300"
                          >
                            Explore All Destinations →
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 5. Universities */}
                <Link
                  href="/universities"
                  aria-current={isActive('/universities') ? 'page' : undefined}
                  className={navLinkClass(isActive('/universities'))}
                  onMouseEnter={() => setOpenDropdown(null)}
                >
                  Universities
                </Link>

                {/* 6. Courses */}
                <Link
                  href="/courses"
                  aria-current={isActive('/courses') ? 'page' : undefined}
                  className={navLinkClass(isActive('/courses'))}
                  onMouseEnter={() => setOpenDropdown(null)}
                >
                  Courses
                </Link>

                {/* 7. Scholarships */}
                <Link
                  href="/scholarships"
                  aria-current={isActive('/scholarships') ? 'page' : undefined}
                  className={navLinkClass(isActive('/scholarships'))}
                  onMouseEnter={() => setOpenDropdown(null)}
                >
                  Scholarships
                </Link>

                {/* 8. AI Student Corner */}
                <Link
                  href="/student-corner"
                  aria-current={isActive('/student-corner') ? 'page' : undefined}
                  className={navLinkClass(isActive('/student-corner'))}
                  onMouseEnter={() => setOpenDropdown(null)}
                >
                  AI Student Corner
                </Link>

                {/* 9. Contact Us */}
                <Link
                  href="/contact"
                  aria-current={isActive('/contact') ? 'page' : undefined}
                  className={navLinkClass(isActive('/contact'))}
                  onMouseEnter={() => setOpenDropdown(null)}
                >
                  Contact Us
                </Link>
              </nav>
            </div>

            {/* RIGHT — CONTACT NUMBER & GOLD CONSULTATION CTA */}
            <div className="flex shrink-0 items-center gap-2.5 2xl:gap-3">
              {displayPhone && (
                <a
                  href={phoneHref}
                  target={isPhoneWhatsApp ? '_blank' : undefined}
                  rel={isPhoneWhatsApp ? 'noopener noreferrer' : undefined}
                  title={displayPhone}
                  aria-label={`Contact PENTA at ${displayPhone}`}
                  className="penta-pc-pop hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/95 backdrop-blur-md transition-colors hover:bg-white/20 hover:text-gold-300 md:inline-flex"
                >
                  {isPhoneWhatsApp ? (
                    <MessageCircle className="h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                  ) : (
                    <Phone className="h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                  )}
                  <span className="xl:hidden 2xl:inline">{displayPhone}</span>
                </a>
              )}

              <RectangleButtons
                variant="launch-button"
                mode="dark"
                hue={0}
                saturation={1}
                brightness={1}
                size="sm"
                href={wa.configured ? wa.href : '/contact'}
                external={wa.configured}
                className="hidden whitespace-nowrap sm:inline-flex"
                surfaceClassName="2xl:px-5"
              >
                Get Free Consultation
              </RectangleButtons>

              {/* Mobile / Tablet Menu Button */}
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-expanded={mobileOpen}
                aria-controls="penta-mobile-nav"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 xl:hidden"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </header>

          {/* MOBILE & TABLET RIGHT-TO-LEFT SLIDE-IN DRAWER (70% SCREEN + BLURRED BACKDROP) */}
          <div
            aria-hidden={!mobileOpen}
            className={`fixed inset-0 z-[60] xl:hidden ${mobileOpen ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
          >
            {/* Blurred main page backdrop */}
            <div
              onClick={() => setMobileOpen(false)}
              className={`fixed inset-0 bg-navy-950/35 backdrop-blur-md transition-opacity duration-300 ${mobileOpen ? 'opacity-100' : 'opacity-0'
                }`}
            />

            {/* Slide-in right drawer covering 70% of the viewport */}
            <nav
              id="penta-mobile-nav"
              aria-label="Mobile navigation"
              className={`fixed right-0 top-0 flex h-full w-[70%] flex-col border-l border-white/40 bg-white/80 shadow-2xl backdrop-blur-xl transition-[transform,visibility] duration-300 ease-out ${mobileOpen ? 'visible translate-x-0' : 'invisible translate-x-full'
                }`}
            >
              <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-navy-100 px-3.5 sm:px-4">
                <span className="font-heading text-base font-semibold tracking-wide text-navy-700">
                  Menu
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-navy-50 text-navy-700 transition-colors hover:bg-navy-700 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-1 overflow-y-auto px-3 py-3 sm:px-4">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${isActive('/')
                    ? 'bg-navy-700 font-semibold text-gold-400'
                    : 'text-charcoal hover:bg-white/60 hover:text-navy-700'
                    }`}
                >
                  Home
                </Link>

                <Link
                  href="/about"
                  onClick={() => setMobileOpen(false)}
                  className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${isActive('/about')
                    ? 'bg-navy-700 font-semibold text-gold-400'
                    : 'text-charcoal hover:bg-white/60 hover:text-navy-700'
                    }`}
                >
                  About Us
                </Link>

                {/* Mobile Services Accordion */}
                <div>
                  <button
                    type="button"
                    aria-expanded={mobileSubmenu === 'services'}
                    onClick={() =>
                      setMobileSubmenu((curr) => (curr === 'services' ? null : 'services'))
                    }
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${isActive('/services')
                      ? 'bg-navy-700 font-semibold text-gold-400'
                      : 'text-charcoal hover:bg-white/60 hover:text-navy-700'
                      }`}
                  >
                    <span className="truncate">Services</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-150 ${mobileSubmenu === 'services' ? 'rotate-180' : ''
                        }`}
                    />
                  </button>
                  {mobileSubmenu === 'services' && (
                    <div className="mt-1 space-y-0.5 rounded-xl border border-white/60 bg-white/45 p-1.5 backdrop-blur-xl">
                      {services.map((service) => (
                        <Link
                          key={service.slug}
                          href={`/services/${service.slug}`}
                          onClick={() => setMobileOpen(false)}
                          className="block rounded-lg px-3 py-2 text-xs text-charcoal transition-colors hover:bg-navy-700/10 hover:text-navy-700 sm:text-sm"
                        >
                          {service.title}
                        </Link>
                      ))}
                      <Link
                        href="/services"
                        onClick={() => setMobileOpen(false)}
                        className="block rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gold-700 hover:bg-navy-700/10"
                      >
                        All Services →
                      </Link>
                    </div>
                  )}
                </div>

                {/* Mobile Study Destinations Accordion */}
                <div>
                  <button
                    type="button"
                    aria-expanded={mobileSubmenu === 'destinations'}
                    onClick={() =>
                      setMobileSubmenu((curr) =>
                        curr === 'destinations' ? null : 'destinations'
                      )
                    }
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${isActive('/destinations')
                      ? 'bg-navy-700 font-semibold text-gold-400'
                      : 'text-charcoal hover:bg-white/60 hover:text-navy-700'
                      }`}
                  >
                    <span className="truncate">Study Destinations</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-150 ${mobileSubmenu === 'destinations' ? 'rotate-180' : ''
                        }`}
                    />
                  </button>
                  {mobileSubmenu === 'destinations' && (
                    <div className="mt-1 space-y-0.5 rounded-xl border border-white/60 bg-white/45 p-1.5 backdrop-blur-xl">
                      {destinations.map((dest) => (
                        <Link
                          key={dest.slug}
                          href={`/destinations/${dest.slug}`}
                          onClick={() => setMobileOpen(false)}
                          className="block rounded-lg px-3 py-2 text-xs text-charcoal transition-colors hover:bg-navy-700/10 hover:text-navy-700 sm:text-sm"
                        >
                          {dest.name}
                        </Link>
                      ))}
                      <Link
                        href="/destinations"
                        onClick={() => setMobileOpen(false)}
                        className="block rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gold-700 hover:bg-navy-700/10"
                      >
                        All Destinations →
                      </Link>
                    </div>
                  )}
                </div>

                {[
                  { href: '/universities', label: 'Universities' },
                  { href: '/courses', label: 'Courses' },
                  { href: '/scholarships', label: 'Scholarships' },
                  { href: '/student-corner', label: 'AI Student Corner' },
                  { href: '/contact', label: 'Contact Us' },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${isActive(item.href)
                      ? 'bg-navy-700 font-semibold text-gold-400'
                      : 'text-charcoal hover:bg-white/60 hover:text-navy-700'
                      }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              {/* Drawer Footer: Contact Number & Gold Consultation CTA */}
              <div className="shrink-0 space-y-2.5 border-t border-navy-100/70 bg-white/40 p-3.5 backdrop-blur-md">
                {displayPhone && (
                  <a
                    href={phoneHref}
                    target={isPhoneWhatsApp ? '_blank' : undefined}
                    rel={isPhoneWhatsApp ? 'noopener noreferrer' : undefined}
                    className="flex items-center justify-center gap-2 rounded-full border border-navy-200/70 bg-white/80 px-3 py-2 text-xs font-semibold text-navy-700"
                  >
                    {isPhoneWhatsApp ? (
                      <MessageCircle className="h-3.5 w-3.5 shrink-0 text-gold-600" aria-hidden="true" />
                    ) : (
                      <Phone className="h-3.5 w-3.5 shrink-0 text-gold-600" aria-hidden="true" />
                    )}
                    <span className="truncate">{displayPhone}</span>
                  </a>
                )}

                <RectangleButtons
                  variant="launch-button"
                  mode="dark"
                  hue={0}
                  saturation={1}
                  brightness={1}
                  size="sm"
                  fullWidth
                  href={wa.configured ? wa.href : '/contact'}
                  external={wa.configured}
                  onClick={() => setMobileOpen(false)}
                >
                  Get Free Consultation
                </RectangleButtons>
              </div>
            </nav>
          </div>
        </>
  );
}
