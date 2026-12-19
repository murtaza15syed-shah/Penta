import { getSiteSettings, getDestinations, getServices, getTicker } from '@/lib/content';
import { buildWhatsAppLink } from '@/lib/whatsapp';
import { Header } from '@/components/public/header';
import { Footer } from '@/components/public/footer';
import { FloatingWhatsApp } from '@/components/public/floating-whatsapp';

interface PublicLayoutProps {
  children: React.ReactNode;
  isHomepage?: boolean;
  overlayHero?: boolean;
  whatsAppMessage?: string;
}

export async function PublicLayout({
  children,
  isHomepage = false,
  overlayHero = true,
  whatsAppMessage,
}: PublicLayoutProps) {
  const [settings, destinations, services, ticker] = await Promise.all([
    getSiteSettings(),
    getDestinations(),
    getServices(),
    getTicker(),
  ]);

  const wa = buildWhatsAppLink(settings, whatsAppMessage);
  const tickerEnabled = Boolean(ticker?.is_enabled && ticker.message);
  const showTopTicker = tickerEnabled && ticker?.scope === 'all';
  const showHomepageTicker = tickerEnabled && ticker?.scope === 'homepage' && isHomepage;
  const brandStyle = settings.brand_colors
    ? ({
      '--penta-primary': settings.brand_colors.primary,
      '--penta-accent': settings.brand_colors.accent,
      '--penta-background': settings.brand_colors.background,
      '--penta-charcoal': settings.brand_colors.charcoal,
    } as React.CSSProperties)
    : undefined;

  const headerDestinations = destinations.map((d) => ({
    name: d.name,
    slug: d.slug,
  }));
  const headerServices = services.map((s) => ({
    title: s.title,
    slug: s.slug,
  }));

  const activeTicker = (showTopTicker || showHomepageTicker) && ticker ? ticker : null;

  return (
    <div
      className="flex min-h-screen flex-col"
      style={brandStyle}
      data-homepage={isHomepage ? 'true' : undefined}
    >
      <div
        className={`sticky top-0 z-50 ${
          overlayHero
            ? activeTicker
              ? '-mb-[64px] lg:-mb-[72px]'
              : '-mb-[72px] lg:-mb-[80px]'
            : ''
        }`}
      >
        <Header
          settings={settings}
          destinations={headerDestinations}
          services={headerServices}
          whatsAppMessage={whatsAppMessage}
          overlayHero={overlayHero}
          ticker={activeTicker}
        />
      </div>
      <main className="flex-1">{children}</main>
      <Footer settings={settings} destinations={destinations} />
      <FloatingWhatsApp href={wa.href} configured={wa.configured} />
    </div>
  );
}
