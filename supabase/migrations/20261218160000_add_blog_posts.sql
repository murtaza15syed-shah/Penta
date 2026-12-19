/*
# Add Blog / Study Guides table

1. Plain-English summary
Adds `blog_posts` so PENTA administrators can publish study-abroad guides,
intake tips, IELTS/PTE preparation articles and scholarship updates directly
from the Admin Dashboard.

2. Security
- RLS enabled: public visitors can only read published articles (`is_published = true`).
- All write operations happen server-side via authenticated Admin API routes.
*/

CREATE TABLE IF NOT EXISTS blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  excerpt text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Study Abroad Guide',
  cover_image_url text NOT NULL DEFAULT '',
  author_name text NOT NULL DEFAULT 'PENTA Editorial Team',
  read_time_minutes integer NOT NULL DEFAULT 4,
  seo_title text NOT NULL DEFAULT '',
  seo_description text NOT NULL DEFAULT '',
  is_published boolean NOT NULL DEFAULT false,
  is_sample boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON blog_posts (is_published, published_at DESC);

DROP TRIGGER IF EXISTS trg_set_updated_at ON blog_posts;
CREATE TRIGGER trg_set_updated_at
BEFORE UPDATE ON blog_posts
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published blog posts" ON blog_posts;
CREATE POLICY "Public can read published blog posts"
ON blog_posts FOR SELECT TO anon, authenticated USING (is_published = true);

GRANT SELECT ON blog_posts TO anon, authenticated;
GRANT ALL ON blog_posts TO service_role;

-- Seed 2 clearly marked starter guide articles
INSERT INTO blog_posts (
  slug, title, excerpt, body, category, cover_image_url, author_name,
  read_time_minutes, seo_title, seo_description, is_published, is_sample, published_at
) VALUES
(
  'how-to-choose-your-study-abroad-destination',
  'How to Choose the Right Study Abroad Destination from Pakistan',
  'A practical checklist for Pakistani students and parents comparing tuition budgets, degree duration, English tests and post-study options.',
  E'Choosing a country for your international degree is one of the most important decisions you and your family will make. Rather than relying on trends alone, start with four practical questions:\n\n1. Academic Fit & Degree Structure\nCompare programme length and curriculum style. For example, taught master''s degrees in the UK often take one year, whereas many programmes in Canada, the US, Australia and Germany span 1.5 to 2 years.\n\n2. Total Budget (Tuition + Living Costs)\nLook beyond tuition fees alone. Factor in accommodation, mandatory health insurance, semester contributions, visa fees and proof-of-funds requirements.\n\n3. Entry & Language Requirements\nCheck whether your current qualifications (HSSC, A-Levels, or Bachelor''s) qualify for direct entry or a pathway year, and confirm whether IELTS or PTE Academic is accepted by your target universities.\n\n4. Official Verification & Honest Guidance\nAlways confirm current admission criteria and visa regulations on official university and government portals. Speak with a PENTA consultant to build a realistic shortlist matched to your profile.',
  'Study Abroad Guide',
  'https://images.pexels.com/photos/267885/pexels-photo-267885.jpeg?auto=compress&cs=tinysrgb&w=1400',
  'PENTA Guidance Team',
  4,
  'How to Choose a Study Abroad Destination | PENTA Foreign Education',
  'Practical guidance for Pakistani students comparing international study destinations, budgets, degree lengths and requirements.',
  true, true, now()
),
(
  'ielts-vs-pte-academic-which-test-fits-you',
  'IELTS vs PTE Academic: Understanding the Differences Before You Prepare',
  'Compare test formats, scoring scales and preparation tips — plus how to try free practice tests in PENTA''s AI Student Corner.',
  E'Most English-taught international universities accept IELTS Academic, and a large number also accept PTE Academic — though individual university and visa rules vary by country and programme.\n\nKey Format Differences\n- IELTS Academic uses a 1.0–9.0 band scale and offers computer-delivered or paper-based exams with a face-to-face or video-call speaking interview.\n- PTE Academic is fully computer-based, scored on a 10–90 scale, with integrated tasks that assess speaking, listening, reading and writing together.\n\nHow to Prepare Effectively\n1. Confirm which test your shortlisted universities and student visa route accept before booking.\n2. Take a timed diagnostic practice test to identify whether reading speed, listening detail, academic writing or speaking fluency needs the most focus.\n3. Practice regularly under realistic time limits — you can attempt free IELTS and PTE mock tests anytime in PENTA''s AI Student Corner without creating an account.',
  'Test Preparation',
  'https://images.pexels.com/photos/301926/pexels-photo-301926.jpeg?auto=compress&cs=tinysrgb&w=1400',
  'PENTA Guidance Team',
  3,
  'IELTS vs PTE Academic Guide | PENTA Foreign Education',
  'Compare IELTS Academic and PTE Academic test formats, scoring scales and preparation tips for study abroad applicants.',
  true, true, now()
)
ON CONFLICT (slug) DO NOTHING;
