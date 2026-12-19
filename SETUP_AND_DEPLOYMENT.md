# PENTA Foreign Education — Setup & Deployment Guide

## 1. Environment Variables
Copy `.env.example` to `.env.local` (for local development) or configure the variables in Vercel / Netlify:

- `NEXT_PUBLIC_SUPABASE_URL` — Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Your Supabase public anon key
- `SUPABASE_SERVICE_ROLE_KEY` — Your Supabase service role key (server-side only; never expose to the browser)
- `SESSION_SECRET` — A random 32+ character secret string for session token HMAC hashing
- `ADMIN_SETUP_CODE` — Optional extra passcode required during one-time creation of the first administrator
- `OPENAI_API_KEY` — Optional server-side OpenAI API key to activate AI Writing feedback, Whisper Speaking transcription/evaluation, and the AI Study Abroad Assistant
- `OPENAI_MODEL` — Optional model override (defaults to `gpt-4o-mini`)
- `NEXT_PUBLIC_SITE_URL` — Your live domain (e.g. `https://pentaconsultants.com`) used for `sitemap.xml`, `robots.txt` and canonical URLs

## 2. Apply Supabase Migrations
Run the SQL migration files in `supabase/migrations/` in chronological order in the Supabase SQL Editor (or via `supabase db push`):

1. `20261218122530_create_core_content_tables.sql`
2. `20261218122625_seed_initial_content.sql`
3. `20261218150000_extend_schema_admin_cms_student_corner.sql`
4. `20261218150500_seed_pages_and_mock_tests.sql`
5. `20261218160000_add_blog_posts.sql`

These migrations create all tables, indexes, Row Level Security (RLS) policies, the `media` Storage bucket, initial editable pages, and 4 starter IELTS & PTE practice mock tests.

## 3. Create the First Administrator Account
1. Visit `/admin/login`.
2. When no administrator exists yet, the **One-Time First Administrator Setup** form is displayed.
3. Create your primary `super_admin` account. Immediately after creation, public admin registration is permanently locked (`403 Forbidden`).

## 4. Configure PENTA Website Details
After signing in to `/admin`:
1. Open **Website Settings** (`/admin/settings`) to add PENTA's verified WhatsApp number (which activates all WhatsApp buttons site-wide), office address, business hours, email, social links, logo and SEO defaults.
2. Open **Edit Website** (`/admin/editor`) to reorder, hide, add or edit homepage sections, preview on Desktop/Tablet/Mobile, and publish changes.
3. Open **Announcement Bar** (`/admin/ticker`) to toggle the announcement bar ON/OFF without losing your saved message.
4. Open **Pages & Legal** (`/admin/pages`) to review and customise the About Us, Contact Us, Privacy Policy, Terms & Conditions, Cookie Policy, AI Practice Disclaimer and Study Guidance Disclaimer pages.

## 5. Run Locally & Build
```bash
npm install
npm run typecheck
npm run lint
npm run build
npm run start
```
