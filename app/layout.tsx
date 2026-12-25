import type { Metadata } from 'next';
import { Cormorant_Garamond, Public_Sans } from 'next/font/google';
import { getSiteSettings } from '@/lib/content';
import './globals.css';

const heading = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-heading',
  display: 'swap',
});

const sans = Public_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.seo_title || `${settings.company_name} — ${settings.tagline}`,
      template: `%s | ${settings.company_name}`,
    },
    description: settings.seo_description,
    openGraph: {
      type: 'website',
      siteName: settings.company_name,
      title: settings.seo_title || settings.company_name,
      description: settings.seo_description,
    },
    ...(settings.favicon_url
      ? { icons: { icon: settings.favicon_url } }
      : {}),
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${heading.variable} ${sans.variable}`}>
      <head>
        <link rel="preconnect" href="https://images.pexels.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://images.pexels.com" />
      </head>
      <body>{children}</body>
    </html>
  );
}
