import Link from 'next/link';
import { Facebook, Instagram, Linkedin, Youtube, MapPin, Phone, Mail, Clock } from 'lucide-react';
import { Logo } from './logo';
import type { SiteSettings } from '@/lib/types';

interface FooterProps {
  settings: SiteSettings;
  destinations: { name: string; slug: string }[];
}

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/destinations', label: 'Study Destinations' },
  { href: '/universities', label: 'Universities' },
  { href: '/courses', label: 'Courses' },
  { href: '/scholarships', label: 'Scholarships' },
  { href: '/services', label: 'Our Services' },
  { href: '/student-corner', label: 'AI Student Corner' },
  { href: '/blog', label: 'Study Guides' },
  { href: '/contact', label: 'Contact Us' },
];

const LEGAL_LINKS = [
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms & Conditions' },
  { href: '/cookie-policy', label: 'Cookie Policy' },
  { href: '/ai-disclaimer', label: 'AI Practice Disclaimer' },
  { href: '/study-guidance-disclaimer', label: 'Study Guidance Disclaimer' },
];

const SOCIAL_ICONS: Record<string, typeof Facebook> = {
  facebook: Facebook,
  instagram: Instagram,
  linkedin: Linkedin,
  youtube: Youtube,
};

export function Footer({ settings, destinations }: FooterProps) {
  const socials = Object.entries(settings.social_links ?? {}).filter(([, url]) => url);

  return (
    <footer className="bg-navy-700 text-white">
      <div className="container-penta grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:py-16">
        <div className="space-y-4">
          <Logo variant="white" logoUrl={settings.logo_url} companyName={settings.company_name} />
          <p className="text-sm leading-relaxed text-navy-100">
            {settings.footer_intro || settings.tagline}
          </p>
          {socials.length > 0 && (
            <div className="flex gap-3 pt-2">
              {socials.map(([key, url]) => {
                const SocialIcon = SOCIAL_ICONS[key];
                if (!SocialIcon) return null;
                return (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${settings.company_name} on ${key}`}
                    className="penta-pc-pop inline-flex h-9 w-9 items-center justify-center rounded-full bg-navy-600 text-navy-50 transition-colors hover:bg-gold-500 hover:text-navy-800"
                  >
                    <SocialIcon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          )}
        </div>

        <nav aria-label="Footer navigation">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold-400">
            Quick Links
          </h3>
          <ul className="space-y-2.5">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-navy-100 transition-colors hover:text-gold-400"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Study destinations">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold-400">
            Destinations
          </h3>
          <ul className="space-y-2.5">
            {destinations.slice(0, 8).map((d) => (
              <li key={d.slug}>
                <Link
                  href={`/destinations/${d.slug}`}
                  className="text-sm text-navy-100 transition-colors hover:text-gold-400"
                >
                  {d.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold-400">
            Contact
          </h3>
          <ul className="space-y-3 text-sm text-navy-100">
            {settings.office_address && (
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>{settings.office_address}</span>
              </li>
            )}
            {settings.contact_phone && (
              <li className="flex gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <a href={`tel:${settings.contact_phone}`} className="hover:text-gold-400">
                  {settings.contact_phone}
                </a>
              </li>
            )}
            {settings.contact_email && (
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <a href={`mailto:${settings.contact_email}`} className="hover:text-gold-400">
                  {settings.contact_email}
                </a>
              </li>
            )}
            {settings.business_hours && (
              <li className="flex gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>{settings.business_hours}</span>
              </li>
            )}
            {!settings.office_address && !settings.contact_phone && !settings.contact_email && (
              <li className="text-navy-200">
                Verified office and contact details will appear here once added in Website Settings.
              </li>
            )}
          </ul>
          <div className="mt-5">
            <Link
              href="/contact"
              className="penta-pc-pop inline-flex items-center rounded-full border border-gold-400/50 px-4 py-2 text-xs font-semibold text-gold-300 transition hover:bg-gold-500 hover:text-navy-800"
            >
              Visit Contact Page
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-navy-600">
        <div className="container-penta flex flex-col items-center justify-between gap-4 py-5 text-xs text-navy-200 lg:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.company_name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {LEGAL_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-gold-400">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
