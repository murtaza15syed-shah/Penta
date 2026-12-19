/*
# Create PENTA core content tables (Stage 1 foundation)

1. Plain-English summary
Creates the database foundation for the PENTA Foreign Education website:
site-wide settings, homepage sections, the announcement ticker, study
destinations, universities, courses (study fields), scholarships, services,
student testimonials (stories), and a media library.

2. New Tables
- `site_settings` (singleton row, id = 1): company name, tagline, WhatsApp
  number, contact details, social links, footer intro, default SEO metadata.
- `homepage_sections`: one row per homepage section. `section_key` identifies
  the section (hero, destinations, ...), `content` (jsonb) holds its editable
  copy and settings, `sort_order` controls display order, `is_visible` shows
  or hides it.
- `website_ticker` (singleton row, id = 1): announcement ticker with
  `is_enabled` ON/OFF toggle (message is preserved when OFF), message text,
  background/text colours, scroll speed in seconds, display mode
  (scroll/static) and scope (all pages / homepage only).
- `destinations`: countries students can study in. `slug` for page URLs,
  flag emoji, short card description, longer intro, `content` jsonb for
  country-specific sections, image, display order, publish flag, sample flag.
- `universities`: university directory entries linked to a destination,
  with logo, website link, featured flag, publish flag, sample flag.
- `courses`: study fields / courses with icon, description, publish and
  sample flags.
- `scholarships`: scholarship listings with country, university, eligibility,
  funding, deadline, official link, publish flag, sample flag, last-updated.
- `services`: PENTA services with icon, short description, `content` jsonb
  for the detail page, display order, publish flag.
- `testimonials`: student success stories with name, photo, testimonial,
  destination, university, publish flag and sample flag.
- `media_assets`: central media library records (URL, type, alt text, title).

3. Security changes
- Row Level Security enabled on every table.
- Public website needs read access: SELECT granted to `anon` and
  `authenticated`, with policies that expose only published content rows
  (singletons site_settings / website_ticker / homepage_sections are public
  by definition; homepage_sections rows are visible only when is_visible).
- Write access is intentionally NOT granted yet: content management arrives
  with the admin dashboard (Stage 3/4), which will authenticate admins.
- `service_role` (used by trusted server code) granted SELECT; it bypasses
  RLS but still needs the grant.

4. Important notes
- All rows use generated uuid primary keys except the two singleton
  settings tables which are constrained to a single row (id = 1).
- Timestamps on all tables; `updated_at` maintained by triggers.
- Seeding happens in a separate migration.
*/

-- ───────────────────────── tables ─────────────────────────

CREATE TABLE IF NOT EXISTS site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  company_name text NOT NULL DEFAULT 'PENTA Foreign Education',
  tagline text NOT NULL DEFAULT 'Your Gateway to Global Education.',
  whatsapp_number text NOT NULL DEFAULT '',
  contact_phone text NOT NULL DEFAULT '',
  contact_email text NOT NULL DEFAULT '',
  office_address text NOT NULL DEFAULT '',
  business_hours text NOT NULL DEFAULT '',
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  footer_intro text NOT NULL DEFAULT '',
  seo_title text NOT NULL DEFAULT '',
  seo_description text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS homepage_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key text UNIQUE NOT NULL,
  title text NOT NULL DEFAULT '',
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS website_ticker (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  is_enabled boolean NOT NULL DEFAULT false,
  message text NOT NULL DEFAULT '',
  background_color text NOT NULL DEFAULT '#12345A',
  text_color text NOT NULL DEFAULT '#FFFFFF',
  speed integer NOT NULL DEFAULT 30,
  display_mode text NOT NULL DEFAULT 'scroll' CHECK (display_mode IN ('scroll','static')),
  scope text NOT NULL DEFAULT 'all' CHECK (scope IN ('all','homepage')),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS destinations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  flag_emoji text NOT NULL DEFAULT '',
  short_description text NOT NULL DEFAULT '',
  intro text NOT NULL DEFAULT '',
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  image_url text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS universities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  destination_id uuid REFERENCES destinations(id) ON DELETE SET NULL,
  description text NOT NULL DEFAULT '',
  logo_url text NOT NULL DEFAULT '',
  website_url text NOT NULL DEFAULT '',
  is_featured boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  field text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  icon text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS scholarships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  country text NOT NULL DEFAULT '',
  university text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  eligibility text NOT NULL DEFAULT '',
  funding text NOT NULL DEFAULT '',
  deadline date,
  official_link text NOT NULL DEFAULT '',
  is_published boolean NOT NULL DEFAULT true,
  is_sample boolean NOT NULL DEFAULT false,
  last_updated timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  icon text NOT NULL DEFAULT '',
  short_description text NOT NULL DEFAULT '',
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name text NOT NULL,
  photo_url text NOT NULL DEFAULT '',
  testimonial text NOT NULL DEFAULT '',
  destination text NOT NULL DEFAULT '',
  university text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT false,
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url text NOT NULL,
  media_type text NOT NULL DEFAULT 'image',
  alt_text text NOT NULL DEFAULT '',
  title text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ───────────────────────── indexes ─────────────────────────

CREATE INDEX IF NOT EXISTS idx_destinations_published ON destinations (is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_universities_published ON universities (is_published, is_featured);
CREATE INDEX IF NOT EXISTS idx_universities_destination ON universities (destination_id);
CREATE INDEX IF NOT EXISTS idx_courses_published ON courses (is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_scholarships_published ON scholarships (is_published, is_sample);
CREATE INDEX IF NOT EXISTS idx_services_published ON services (is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_testimonials_published ON testimonials (is_published, sort_order);

-- ───────────────────── updated_at triggers ─────────────────────

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['site_settings','homepage_sections','website_ticker','destinations','universities','courses','services']
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_set_updated_at ON %I', t);
    EXECUTE format(
      'CREATE TRIGGER trg_set_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()', t);
  END LOOP;
END $$;

-- ─────────────────── RLS, policies, grants ───────────────────

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE homepage_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_ticker ENABLE ROW LEVEL SECURITY;
ALTER TABLE destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE scholarships ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_assets ENABLE ROW LEVEL SECURITY;

-- Singleton/public-by-definition content
DROP POLICY IF EXISTS "Public can read site settings" ON site_settings;
CREATE POLICY "Public can read site settings"
ON site_settings FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read ticker" ON website_ticker;
CREATE POLICY "Public can read ticker"
ON website_ticker FOR SELECT TO anon, authenticated USING (true);

-- Homepage sections: only visible rows are public
DROP POLICY IF EXISTS "Public can read visible homepage sections" ON homepage_sections;
CREATE POLICY "Public can read visible homepage sections"
ON homepage_sections FOR SELECT TO anon, authenticated USING (is_visible = true);

-- Directory content: only published rows are public
DROP POLICY IF EXISTS "Public can read published destinations" ON destinations;
CREATE POLICY "Public can read published destinations"
ON destinations FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "Public can read published universities" ON universities;
CREATE POLICY "Public can read published universities"
ON universities FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "Public can read published courses" ON courses;
CREATE POLICY "Public can read published courses"
ON courses FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "Public can read published scholarships" ON scholarships;
CREATE POLICY "Public can read published scholarships"
ON scholarships FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "Public can read published services" ON services;
CREATE POLICY "Public can read published services"
ON services FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "Public can read published testimonials" ON testimonials;
CREATE POLICY "Public can read published testimonials"
ON testimonials FOR SELECT TO anon, authenticated USING (is_published = true);

GRANT SELECT ON site_settings TO anon, authenticated, service_role;
GRANT SELECT ON homepage_sections TO anon, authenticated, service_role;
GRANT SELECT ON website_ticker TO anon, authenticated, service_role;
GRANT SELECT ON destinations TO anon, authenticated, service_role;
GRANT SELECT ON universities TO anon, authenticated, service_role;
GRANT SELECT ON courses TO anon, authenticated, service_role;
GRANT SELECT ON scholarships TO anon, authenticated, service_role;
GRANT SELECT ON services TO anon, authenticated, service_role;
GRANT SELECT ON testimonials TO anon, authenticated, service_role;
GRANT SELECT ON media_assets TO anon, authenticated, service_role;