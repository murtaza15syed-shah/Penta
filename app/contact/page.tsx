import type { Metadata } from 'next';
import { MapPin, Phone, Mail, Clock, MessageCircle, Info } from 'lucide-react';
import { getDestinations, getPageBySlug, getSiteSettings } from '@/lib/content';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/whatsapp';
import { PublicLayout } from '@/components/public/public-layout';
import { PageHero } from '@/components/public/page-hero';
import { ContactEnquiryForm } from '@/components/public/contact-form';

export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('contact');
  return {
    title: page?.seo_title || 'Contact Us',
    description:
      page?.seo_description ||
      'Contact PENTA Foreign Education via WhatsApp or enquiry form for personalised international study guidance.',
    alternates: { canonical: '/contact' },
  };
}

export default async function ContactPage() {
  const [page, settings, destinations] = await Promise.all([
    getPageBySlug('contact'),
    getSiteSettings(),
    getDestinations(),
  ]);

  const wa = buildWhatsAppLink(settings, WHATSAPP_MESSAGES.general);
  const c = (page?.content ?? {}) as Record<string, unknown>;
  const intro =
    typeof c.introduction === 'string'
      ? c.introduction
      : 'Speak with our consultants for clear, honest guidance on studying abroad.';

  const hasOfficeDetails = Boolean(
    settings.office_address ||
      settings.contact_phone ||
      settings.contact_email ||
      settings.business_hours
  );

  return (
    <PublicLayout whatsAppMessage={WHATSAPP_MESSAGES.general}>
      <PageHero
        eyebrow="Get In Touch"
        title={page?.title || `Contact ${settings.company_name}`}
        subtitle={page?.subtitle || intro}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Contact Us' }]}
      />

      <section className="bg-offwhite py-14 lg:py-20">
        <div className="container-penta grid gap-8 lg:grid-cols-12">
          {/* Left: WhatsApp & Verified Office Info */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl bg-navy-700 p-7 text-white shadow-lg">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
                Primary Consultation Channel
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-white">
                {typeof c.whatsapp_heading === 'string'
                  ? c.whatsapp_heading
                  : 'WhatsApp Consultation'}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-navy-100">
                {typeof c.whatsapp_description === 'string'
                  ? c.whatsapp_description
                  : 'Message a PENTA consultant directly on WhatsApp to discuss study destinations, universities, courses and applications.'}
              </p>
              <div className="mt-6">
                {wa.configured ? (
                  <a
                    href={wa.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:brightness-95"
                  >
                    <MessageCircle className="h-5 w-5" />
                    Start WhatsApp Consultation
                  </a>
                ) : (
                  <div className="rounded-xl border border-gold-400/40 bg-navy-800/80 p-4 text-xs leading-relaxed text-navy-100">
                    WhatsApp consultation link will activate automatically once PENTA configures its
                    official WhatsApp number in Website Settings. In the meantime, please use the
                    enquiry form on this page.
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-navy-100 bg-white p-7 shadow-sm">
              <h2 className="text-xl font-semibold text-navy-700">Office &amp; Contact Details</h2>
              {hasOfficeDetails ? (
                <ul className="mt-5 space-y-4 text-sm text-charcoal">
                  {settings.office_address && (
                    <li className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Office Location
                        </p>
                        <p className="mt-0.5">{settings.office_address}</p>
                      </div>
                    </li>
                  )}
                  {settings.business_hours && (
                    <li className="flex items-start gap-3">
                      <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Business Hours
                        </p>
                        <p className="mt-0.5">{settings.business_hours}</p>
                      </div>
                    </li>
                  )}
                  {settings.contact_phone && (
                    <li className="flex items-start gap-3">
                      <Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Phone
                        </p>
                        <a
                          href={`tel:${settings.contact_phone}`}
                          className="mt-0.5 font-medium text-navy-700 hover:text-gold-600"
                        >
                          {settings.contact_phone}
                        </a>
                      </div>
                    </li>
                  )}
                  {settings.contact_email && (
                    <li className="flex items-start gap-3">
                      <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Email
                        </p>
                        <a
                          href={`mailto:${settings.contact_email}`}
                          className="mt-0.5 font-medium text-navy-700 hover:text-gold-600"
                        >
                          {settings.contact_email}
                        </a>
                      </div>
                    </li>
                  )}
                </ul>
              ) : (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-offwhite p-4 text-xs leading-relaxed text-muted-foreground">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-navy-500" />
                  <span>
                    Verified office address, phone number and business hours have not been added
                    yet. Administrators can add official contact details anytime in Website
                    Settings.
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right: Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-navy-100 bg-white p-7 shadow-sm sm:p-9">
              <h2 className="text-2xl font-semibold text-navy-700">
                {typeof c.form_heading === 'string' ? c.form_heading : 'Send Us an Enquiry'}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {typeof c.form_description === 'string'
                  ? c.form_description
                  : 'Share your study plans or questions below and our consultants will get in touch.'}
              </p>
              <div className="mt-6">
                <ContactEnquiryForm
                  destinations={destinations.map((d) => ({ name: d.name, slug: d.slug }))}
                />
              </div>
              {typeof c.guidance_note === 'string' && c.guidance_note && (
                <p className="mt-6 border-t border-navy-50 pt-4 text-xs leading-relaxed text-muted-foreground">
                  {c.guidance_note}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
