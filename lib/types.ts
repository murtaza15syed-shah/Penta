export interface BrandColors {
  primary: string;
  accent: string;
  background: string;
  charcoal: string;
}

export interface SiteSettings {
  company_name: string;
  tagline: string;
  whatsapp_number: string;
  contact_phone: string;
  contact_email: string;
  office_address: string;
  business_hours: string;
  social_links: Record<string, string>;
  footer_intro: string;
  seo_title: string;
  seo_description: string;
  logo_url?: string;
  favicon_url?: string;
  brand_colors?: BrandColors;
  ai_system_prompt?: string;
  updated_at?: string;
}

export interface HomepageSection {
  id: string;
  section_key: string;
  section_type?: string;
  background_tone?: 'auto' | 'white' | 'light' | 'navy';
  title: string;
  content: Record<string, unknown>;
  sort_order: number;
  is_visible: boolean;
  draft_title?: string | null;
  draft_content?: Record<string, unknown> | null;
  draft_is_visible?: boolean | null;
  draft_sort_order?: number | null;
  has_unpublished_changes?: boolean;
  updated_at?: string;
}

export interface DestinationFaq {
  q: string;
  a: string;
}

export interface DestinationContent {
  why_study?: string[];
  education_system?: string;
  admission_requirements?: string[];
  application_process?: string[];
  student_guidance?: string;
  faqs?: DestinationFaq[];
  note?: string;
  [key: string]: unknown;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  flag_emoji: string;
  short_description: string;
  intro: string;
  content: DestinationContent;
  image_url: string;
  sort_order: number;
  is_published: boolean;
  is_sample: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface University {
  id: string;
  slug: string;
  name: string;
  destination_id: string | null;
  description: string;
  logo_url: string;
  image_url?: string;
  city?: string;
  study_fields?: string[];
  content?: Record<string, unknown>;
  website_url: string;
  is_featured: boolean;
  is_published: boolean;
  is_sample: boolean;
  created_at?: string;
  updated_at?: string;
  destination?: { id?: string; name: string; slug: string; flag_emoji: string } | null;
}

export interface Course {
  id: string;
  slug: string;
  name: string;
  field: string;
  study_level?: string;
  duration?: string;
  destinations?: string[];
  description: string;
  content?: Record<string, unknown>;
  icon: string;
  sort_order: number;
  is_published: boolean;
  is_sample: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Scholarship {
  id: string;
  slug: string;
  title: string;
  country: string;
  university: string;
  description: string;
  eligibility: string;
  funding: string;
  funding_type?: string;
  study_level?: string;
  deadline: string | null;
  official_link: string;
  content?: Record<string, unknown>;
  is_published: boolean;
  is_sample: boolean;
  last_updated: string;
  created_at?: string;
}

export interface Service {
  id: string;
  slug: string;
  title: string;
  icon: string;
  short_description: string;
  content: Record<string, unknown>;
  sort_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Testimonial {
  id: string;
  student_name: string;
  photo_url: string;
  testimonial: string;
  destination: string;
  university: string;
  sort_order: number;
  is_published: boolean;
  is_sample: boolean;
  created_at?: string;
}

export interface TickerConfig {
  is_enabled: boolean;
  message: string;
  background_color: string;
  text_color: string;
  speed: number;
  display_mode: 'scroll' | 'static';
  scope: 'all' | 'homepage';
  updated_at?: string;
}

export interface MediaAsset {
  id: string;
  url: string;
  media_type: string;
  alt_text: string;
  title: string;
  storage_path?: string;
  file_name?: string;
  mime_type?: string;
  file_size?: number;
  created_at: string;
  updated_at?: string;
}

export interface PageContent {
  id: string;
  slug: string;
  page_type: 'page' | 'legal';
  title: string;
  subtitle: string;
  seo_title: string;
  seo_description: string;
  content: Record<string, unknown>;
  draft_content?: Record<string, unknown> | null;
  has_unpublished_changes?: boolean;
  is_published: boolean;
  is_sample: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ContentVersion {
  id: string;
  entity_type: string;
  entity_id: string;
  entity_label: string;
  action: string;
  snapshot: Record<string, unknown>;
  changed_by: string | null;
  changed_by_name: string;
  created_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: 'super_admin' | 'admin' | 'editor';
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface StudentUser {
  id: string;
  email: string;
  full_name: string;
  target_destination: string;
  target_test: string;
  created_at: string;
}

export interface MockTestQuestionGroup {
  from: number;
  to: number;
  title?: string;
  instruction: string;
}

export interface MockTestSection {
  title: string;
  subtitle?: string;
  passage?: string;
  audio_script?: string;
  recommended_minutes?: number;
  source_reference?: string;
  question_groups?: MockTestQuestionGroup[];
}

export interface MockTest {
  id: string;
  slug: string;
  exam_type: 'IELTS' | 'PTE';
  category: string;
  title: string;
  description: string;
  instructions: string;
  duration_minutes: number;
  difficulty: string;
  sections: MockTestSection[];
  is_published: boolean;
  is_sample: boolean;
  sort_order: number;
  question_count?: number;
}

export interface MockTestQuestion {
  id: string;
  test_id: string;
  section_index: number;
  question_number: number;
  question_type: 'mcq' | 'true_false_ng' | 'fill_blank';
  prompt: string;
  options: string[];
  correct_answer?: string;
  explanation?: string;
  points: number;
}

export interface MockTestAttempt {
  id: string;
  test_id: string;
  student_id: string | null;
  score: number;
  max_score: number;
  percentage: number;
  estimated_band: string;
  section_breakdown: Array<{
    section_index: number;
    title: string;
    correct: number;
    total: number;
    percentage: number;
  }>;
  time_spent_seconds: number;
  completed_at: string;
  test?: {
    slug: string;
    title: string;
    exam_type: 'IELTS' | 'PTE';
    category: string;
  };
}

export interface ContactEnquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  destination: string;
  subject: string;
  message: string;
  source_page: string;
  status: 'new' | 'contacted' | 'resolved';
  created_at: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  cover_image_url: string;
  author_name: string;
  read_time_minutes: number;
  seo_title: string;
  seo_description: string;
  is_published: boolean;
  is_sample: boolean;
  published_at: string | null;
  created_at?: string;
  updated_at?: string;
}
