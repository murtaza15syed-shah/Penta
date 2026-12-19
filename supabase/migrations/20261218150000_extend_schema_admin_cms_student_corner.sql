/*
# Extend PENTA schema for Admin CMS, Version History, Media Storage, and AI Student Corner

1. Plain-English summary
Extends the Stage 1 database schema while preserving all existing tables and data:
- Adds branding/AI settings columns to `site_settings`.
- Adds draft/publish, section_type, and background tone columns to `homepage_sections`.
- Adds richer profile fields to `universities`, `courses`, `scholarships`, and `media_assets`.
- Creates `pages_content` for editable About, Contact, and Legal pages.
- Creates `admin_users`, `admin_sessions`, and `rate_limit_entries` for secure server-side admin auth.
- Creates `content_versions` for database-backed change history and one-click restore.
- Creates `contact_enquiries` for student contact submissions.
- Creates `student_users`, `student_sessions`, `mock_tests`, `mock_test_questions`,
  `mock_test_attempts`, and `ai_practice_submissions` for the AI Student Corner.
- Configures the `media` Supabase Storage bucket with public read and validated uploads.

2. Security model
- Row Level Security enabled on every table.
- Sensitive tables (admin auth, sessions, rate limits, student accounts, private attempts,
  test answer keys, enquiries, version history) have NO public/anon policies.
- All privileged reads/writes happen server-side via Next.js API routes using `service_role`
  after verifying HttpOnly session cookies and role permissions.
*/

-- ─────────────────── 1. Extend existing tables ───────────────────

ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS logo_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS favicon_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS brand_colors jsonb NOT NULL DEFAULT '{"primary":"#12345A","accent":"#D9A441","background":"#F4F7FB","charcoal":"#202B38"}'::jsonb,
  ADD COLUMN IF NOT EXISTS ai_system_prompt text NOT NULL DEFAULT '';

ALTER TABLE homepage_sections
  ADD COLUMN IF NOT EXISTS section_type text NOT NULL DEFAULT 'builtin',
  ADD COLUMN IF NOT EXISTS background_tone text NOT NULL DEFAULT 'auto',
  ADD COLUMN IF NOT EXISTS draft_title text,
  ADD COLUMN IF NOT EXISTS draft_content jsonb,
  ADD COLUMN IF NOT EXISTS draft_is_visible boolean,
  ADD COLUMN IF NOT EXISTS draft_sort_order integer,
  ADD COLUMN IF NOT EXISTS has_unpublished_changes boolean NOT NULL DEFAULT false;

ALTER TABLE universities
  ADD COLUMN IF NOT EXISTS image_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS city text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS study_fields text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS content jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE courses
  ADD COLUMN IF NOT EXISTS study_level text NOT NULL DEFAULT 'All Levels',
  ADD COLUMN IF NOT EXISTS duration text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS destinations text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS content jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE scholarships
  ADD COLUMN IF NOT EXISTS funding_type text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS study_level text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS content jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE media_assets
  ADD COLUMN IF NOT EXISTS storage_path text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS file_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS mime_type text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS file_size bigint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

-- ─────────────────── 2. Admin auth & security ───────────────────

CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'editor')),
  is_active boolean NOT NULL DEFAULT true,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token_hash text UNIQUE NOT NULL,
  expires_at timestamptz NOT NULL,
  ip_address text NOT NULL DEFAULT '',
  user_agent text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS rate_limit_entries (
  key text PRIMARY KEY,
  attempts integer NOT NULL DEFAULT 1,
  window_start timestamptz NOT NULL DEFAULT now(),
  blocked_until timestamptz
);

-- ─────────────────── 3. Editable pages, versions & enquiries ───────────────────

CREATE TABLE IF NOT EXISTS pages_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  page_type text NOT NULL DEFAULT 'page' CHECK (page_type IN ('page', 'legal')),
  title text NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  seo_title text NOT NULL DEFAULT '',
  seo_description text NOT NULL DEFAULT '',
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  draft_content jsonb,
  has_unpublished_changes boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS content_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  entity_label text NOT NULL DEFAULT '',
  action text NOT NULL DEFAULT 'publish',
  snapshot jsonb NOT NULL,
  changed_by uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  changed_by_name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS contact_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  destination text NOT NULL DEFAULT '',
  subject text NOT NULL DEFAULT '',
  message text NOT NULL,
  source_page text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'resolved')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ─────────────────── 4. Student accounts & AI Student Corner ───────────────────

CREATE TABLE IF NOT EXISTS student_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  password_hash text NOT NULL,
  target_destination text NOT NULL DEFAULT '',
  target_test text NOT NULL DEFAULT 'IELTS',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS student_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES student_users(id) ON DELETE CASCADE,
  token_hash text UNIQUE NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mock_tests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  exam_type text NOT NULL CHECK (exam_type IN ('IELTS', 'PTE')),
  category text NOT NULL,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  instructions text NOT NULL DEFAULT '',
  duration_minutes integer NOT NULL DEFAULT 20,
  difficulty text NOT NULL DEFAULT 'Intermediate',
  sections jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_published boolean NOT NULL DEFAULT true,
  is_sample boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mock_test_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id uuid NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  section_index integer NOT NULL DEFAULT 0,
  question_number integer NOT NULL,
  question_type text NOT NULL DEFAULT 'mcq' CHECK (question_type IN ('mcq', 'true_false_ng', 'fill_blank')),
  prompt text NOT NULL,
  options jsonb NOT NULL DEFAULT '[]'::jsonb,
  correct_answer text NOT NULL,
  explanation text NOT NULL DEFAULT '',
  points integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (test_id, question_number)
);

CREATE TABLE IF NOT EXISTS mock_test_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id uuid NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  student_id uuid REFERENCES student_users(id) ON DELETE SET NULL,
  guest_session_id text NOT NULL DEFAULT '',
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  score integer NOT NULL DEFAULT 0,
  max_score integer NOT NULL DEFAULT 0,
  percentage numeric(5,2) NOT NULL DEFAULT 0,
  estimated_band text NOT NULL DEFAULT '',
  section_breakdown jsonb NOT NULL DEFAULT '[]'::jsonb,
  time_spent_seconds integer NOT NULL DEFAULT 0,
  completed_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_practice_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES student_users(id) ON DELETE SET NULL,
  guest_session_id text NOT NULL DEFAULT '',
  practice_type text NOT NULL CHECK (practice_type IN ('writing', 'speaking')),
  exam_type text NOT NULL CHECK (exam_type IN ('IELTS', 'PTE')),
  prompt_title text NOT NULL DEFAULT '',
  prompt_text text NOT NULL DEFAULT '',
  submission_text text NOT NULL DEFAULT '',
  transcript text NOT NULL DEFAULT '',
  word_count integer NOT NULL DEFAULT 0,
  estimated_score text NOT NULL DEFAULT '',
  feedback jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ─────────────────── 5. Indexes ───────────────────

CREATE INDEX IF NOT EXISTS idx_admin_sessions_token ON admin_sessions (token_hash);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires ON admin_sessions (expires_at);
CREATE INDEX IF NOT EXISTS idx_pages_content_slug ON pages_content (slug, is_published);
CREATE INDEX IF NOT EXISTS idx_content_versions_entity ON content_versions (entity_type, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_content_versions_created ON content_versions (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_enquiries_status ON contact_enquiries (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_student_sessions_token ON student_sessions (token_hash);
CREATE INDEX IF NOT EXISTS idx_mock_tests_exam ON mock_tests (exam_type, is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_mock_test_questions_test ON mock_test_questions (test_id, question_number);
CREATE INDEX IF NOT EXISTS idx_mock_test_attempts_student ON mock_test_attempts (student_id, completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_practice_student ON ai_practice_submissions (student_id, created_at DESC);

-- ─────────────────── 6. Updated_at triggers ───────────────────

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['media_assets','admin_users','pages_content','student_users','mock_tests']
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_set_updated_at ON %I', t);
    EXECUTE format(
      'CREATE TRIGGER trg_set_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()', t);
  END LOOP;
END $$;

-- ─────────────────── 7. RLS, Policies & Grants ───────────────────

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE rate_limit_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE pages_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_test_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_practice_submissions ENABLE ROW LEVEL SECURITY;

-- Public read only on published pages and published mock test metadata (never answer keys)
DROP POLICY IF EXISTS "Public can read published pages" ON pages_content;
CREATE POLICY "Public can read published pages"
ON pages_content FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "Public can read published mock tests" ON mock_tests;
CREATE POLICY "Public can read published mock tests"
ON mock_tests FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "Public can read media assets" ON media_assets;
CREATE POLICY "Public can read media assets"
ON media_assets FOR SELECT TO anon, authenticated USING (true);

GRANT SELECT ON pages_content TO anon, authenticated;
GRANT SELECT ON mock_tests TO anon, authenticated;

-- Service role full access for trusted server-side API routes
GRANT ALL ON site_settings TO service_role;
GRANT ALL ON homepage_sections TO service_role;
GRANT ALL ON website_ticker TO service_role;
GRANT ALL ON destinations TO service_role;
GRANT ALL ON universities TO service_role;
GRANT ALL ON courses TO service_role;
GRANT ALL ON scholarships TO service_role;
GRANT ALL ON services TO service_role;
GRANT ALL ON testimonials TO service_role;
GRANT ALL ON media_assets TO service_role;
GRANT ALL ON admin_users TO service_role;
GRANT ALL ON admin_sessions TO service_role;
GRANT ALL ON rate_limit_entries TO service_role;
GRANT ALL ON pages_content TO service_role;
GRANT ALL ON content_versions TO service_role;
GRANT ALL ON contact_enquiries TO service_role;
GRANT ALL ON student_users TO service_role;
GRANT ALL ON student_sessions TO service_role;
GRANT ALL ON mock_tests TO service_role;
GRANT ALL ON mock_test_questions TO service_role;
GRANT ALL ON mock_test_attempts TO service_role;
GRANT ALL ON ai_practice_submissions TO service_role;

-- ─────────────────── 8. Supabase Storage Bucket for Media Library ───────────────────

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'storage' AND table_name = 'buckets') THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES (
      'media',
      'media',
      true,
      5242880,
      ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/x-icon']
    )
    ON CONFLICT (id) DO NOTHING;
  END IF;
END $$;
