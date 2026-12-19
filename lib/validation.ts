import { z } from 'zod';
import { isSafeUrl } from './security';

const safeUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(isSafeUrl, { message: 'Please enter a valid http(s) URL or relative path starting with /.' })
  .optional()
  .default('');

const hexColorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Please use a valid 6-digit hex colour such as #12345A.');

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').max(200),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
});

export const adminSetupSchema = z.object({
  full_name: z.string().trim().min(2, 'Please enter your name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(200),
  password: z
    .string()
    .min(10, 'Admin password must be at least 10 characters.')
    .max(128),
  setup_code: z.string().trim().optional().default(''),
});

export const studentRegisterSchema = z.object({
  full_name: z.string().trim().min(2, 'Please enter your full name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(200),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
  target_destination: z.string().trim().max(120).optional().default(''),
  target_test: z.enum(['IELTS', 'PTE', 'Both']).optional().default('IELTS'),
});

export const studentLoginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').max(200),
  password: z.string().min(1, 'Please enter your password.').max(128),
});

export const siteSettingsSchema = z.object({
  company_name: z.string().trim().min(1, 'Company name is required.').max(140),
  tagline: z.string().trim().max(240).optional().default(''),
  whatsapp_number: z
    .string()
    .trim()
    .max(30)
    .refine((v) => v === '' || /^[+\d\s()-]{7,25}$/.test(v), {
      message: 'Please enter a valid WhatsApp phone number including country code (e.g. +923001234567).',
    })
    .optional()
    .default(''),
  contact_phone: z.string().trim().max(40).optional().default(''),
  contact_email: z
    .string()
    .trim()
    .max(200)
    .refine((v) => v === '' || z.string().email().safeParse(v).success, {
      message: 'Please enter a valid contact email address.',
    })
    .optional()
    .default(''),
  office_address: z.string().trim().max(500).optional().default(''),
  business_hours: z.string().trim().max(240).optional().default(''),
  social_links: z.record(z.string().trim().max(500)).optional().default({}),
  footer_intro: z.string().trim().max(800).optional().default(''),
  seo_title: z.string().trim().max(160).optional().default(''),
  seo_description: z.string().trim().max(320).optional().default(''),
  logo_url: safeUrlSchema,
  favicon_url: safeUrlSchema,
  brand_colors: z
    .object({
      primary: hexColorSchema,
      accent: hexColorSchema,
      background: hexColorSchema,
      charcoal: hexColorSchema,
    })
    .optional(),
  ai_system_prompt: z.string().trim().max(4000).optional().default(''),
});

export const tickerSchema = z.object({
  is_enabled: z.boolean(),
  message: z.string().trim().max(500),
  background_color: hexColorSchema,
  text_color: hexColorSchema,
  speed: z.number().int().min(10).max(90),
  display_mode: z.enum(['scroll', 'static']),
  scope: z.enum(['all', 'homepage']),
});

export const destinationSchema = z.object({
  slug: z.string().trim().min(2).max(120),
  name: z.string().trim().min(2, 'Destination name is required.').max(140),
  flag_emoji: z.string().trim().max(16).optional().default('🌍'),
  short_description: z.string().trim().max(400).optional().default(''),
  intro: z.string().trim().max(2500).optional().default(''),
  image_url: safeUrlSchema,
  content: z.record(z.unknown()).optional().default({}),
  sort_order: z.number().int().min(0).max(999).optional().default(0),
  is_published: z.boolean().optional().default(true),
  is_sample: z.boolean().optional().default(false),
});

export const universitySchema = z.object({
  slug: z.string().trim().min(2).max(120),
  name: z.string().trim().min(2, 'University name is required.').max(200),
  destination_id: z.string().uuid().nullable().optional().default(null),
  description: z.string().trim().max(4000).optional().default(''),
  logo_url: safeUrlSchema,
  image_url: safeUrlSchema,
  city: z.string().trim().max(120).optional().default(''),
  study_fields: z.array(z.string().trim().max(100)).optional().default([]),
  content: z.record(z.unknown()).optional().default({}),
  website_url: safeUrlSchema,
  is_featured: z.boolean().optional().default(false),
  is_published: z.boolean().optional().default(true),
  is_sample: z.boolean().optional().default(false),
});

export const courseSchema = z.object({
  slug: z.string().trim().min(2).max(120),
  name: z.string().trim().min(2, 'Course name is required.').max(180),
  field: z.string().trim().max(120).optional().default(''),
  study_level: z.string().trim().max(80).optional().default('All Levels'),
  duration: z.string().trim().max(80).optional().default(''),
  destinations: z.array(z.string().trim().max(100)).optional().default([]),
  description: z.string().trim().max(3000).optional().default(''),
  content: z.record(z.unknown()).optional().default({}),
  icon: z.string().trim().max(40).optional().default('book-open'),
  sort_order: z.number().int().min(0).max(999).optional().default(0),
  is_published: z.boolean().optional().default(true),
  is_sample: z.boolean().optional().default(false),
});

export const scholarshipSchema = z.object({
  slug: z.string().trim().min(2).max(120),
  title: z.string().trim().min(2, 'Scholarship title is required.').max(220),
  country: z.string().trim().max(120).optional().default(''),
  university: z.string().trim().max(200).optional().default(''),
  description: z.string().trim().max(4000).optional().default(''),
  eligibility: z.string().trim().max(3000).optional().default(''),
  funding: z.string().trim().max(500).optional().default(''),
  funding_type: z.string().trim().max(100).optional().default(''),
  study_level: z.string().trim().max(100).optional().default(''),
  deadline: z
    .string()
    .trim()
    .nullable()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  official_link: safeUrlSchema,
  content: z.record(z.unknown()).optional().default({}),
  is_published: z.boolean().optional().default(true),
  is_sample: z.boolean().optional().default(false),
});

export const serviceSchema = z.object({
  slug: z.string().trim().min(2).max(120),
  title: z.string().trim().min(2, 'Service title is required.').max(180),
  icon: z.string().trim().max(40).optional().default('compass'),
  short_description: z.string().trim().max(500).optional().default(''),
  content: z.record(z.unknown()).optional().default({}),
  sort_order: z.number().int().min(0).max(999).optional().default(0),
  is_published: z.boolean().optional().default(true),
});

export const testimonialSchema = z.object({
  student_name: z.string().trim().min(2, 'Student name is required.').max(140),
  photo_url: safeUrlSchema,
  testimonial: z.string().trim().min(10, 'Testimonial text is required.').max(2000),
  destination: z.string().trim().max(120).optional().default(''),
  university: z.string().trim().max(200).optional().default(''),
  sort_order: z.number().int().min(0).max(999).optional().default(0),
  is_published: z.boolean().optional().default(false),
  is_sample: z.boolean().optional().default(false),
});

export const pageContentSchema = z.object({
  slug: z.string().trim().min(2).max(120),
  page_type: z.enum(['page', 'legal']).optional().default('page'),
  title: z.string().trim().min(2).max(200),
  subtitle: z.string().trim().max(400).optional().default(''),
  seo_title: z.string().trim().max(160).optional().default(''),
  seo_description: z.string().trim().max(320).optional().default(''),
  content: z.record(z.unknown()),
  is_published: z.boolean().optional().default(true),
  is_sample: z.boolean().optional().default(false),
  mode: z.enum(['draft', 'publish']).optional().default('publish'),
});

export const homepageSectionUpdateSchema = z.object({
  id: z.string().uuid().optional(),
  section_key: z.string().trim().min(2).max(80).optional(),
  section_type: z.string().trim().max(40).optional().default('builtin'),
  background_tone: z.enum(['auto', 'white', 'light', 'navy']).optional().default('auto'),
  title: z.string().trim().min(1).max(140),
  content: z.record(z.unknown()),
  sort_order: z.number().int().min(0).max(999).optional(),
  is_visible: z.boolean(),
  mode: z.enum(['draft', 'publish']).optional().default('draft'),
});

export const contactEnquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(120),
  email: z
    .string()
    .trim()
    .max(200)
    .refine((v) => v === '' || z.string().email().safeParse(v).success, {
      message: 'Please enter a valid email address.',
    })
    .optional()
    .default(''),
  phone: z.string().trim().max(40).optional().default(''),
  destination: z.string().trim().max(120).optional().default(''),
  subject: z.string().trim().max(160).optional().default(''),
  message: z.string().trim().min(10, 'Please include a short message (at least 10 characters).').max(2500),
  source_page: z.string().trim().max(200).optional().default('/contact'),
});

export const mockSubmissionSchema = z.object({
  test_slug: z.string().trim().min(2).max(120),
  answers: z.record(z.string().max(300)),
  time_spent_seconds: z.number().int().min(0).max(14400).optional().default(0),
  guest_session_id: z.string().trim().max(120).optional().default(''),
});

export const writingPracticeSchema = z.object({
  exam_type: z.enum(['IELTS', 'PTE']),
  task_type: z.string().trim().min(2).max(120),
  prompt_title: z.string().trim().min(2).max(200),
  prompt_text: z.string().trim().min(10).max(2000),
  response_text: z
    .string()
    .trim()
    .min(30, 'Please write at least 30 characters so we can evaluate your writing.')
    .max(8000),
  guest_session_id: z.string().trim().max(120).optional().default(''),
});

export const blogPostSchema = z.object({
  slug: z.string().trim().min(2).max(140),
  title: z.string().trim().min(3, 'Article title is required.').max(220),
  excerpt: z.string().trim().max(600).optional().default(''),
  body: z.string().trim().min(20, 'Article content must be at least 20 characters.').max(25000),
  category: z.string().trim().max(80).optional().default('Study Abroad Guide'),
  cover_image_url: safeUrlSchema,
  author_name: z.string().trim().max(120).optional().default('PENTA Guidance Team'),
  read_time_minutes: z.number().int().min(1).max(60).optional().default(4),
  seo_title: z.string().trim().max(160).optional().default(''),
  seo_description: z.string().trim().max(320).optional().default(''),
  is_published: z.boolean().optional().default(false),
  is_sample: z.boolean().optional().default(false),
  published_at: z.string().nullable().optional(),
});

export const assistantChatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(2000),
      })
    )
    .min(1)
    .max(20),
});
