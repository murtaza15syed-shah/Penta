import { cache } from 'react';
import { getSupabase, isSupabaseConfigured } from './supabase';
import { getSupabaseAdmin, isAdminDbConfigured } from './supabase-admin';
import {
  FALLBACK_BLOG_POSTS,
  FALLBACK_COURSES,
  FALLBACK_DESTINATIONS,
  FALLBACK_HOMEPAGE_SECTIONS,
  FALLBACK_MOCK_TESTS,
  FALLBACK_PAGES,
  FALLBACK_SERVICES,
  FALLBACK_TICKER,
} from './fallback-data';
import type {
  SiteSettings,
  HomepageSection,
  Destination,
  University,
  Course,
  Scholarship,
  Service,
  Testimonial,
  TickerConfig,
  PageContent,
  MockTest,
  MockTestQuestion,
  BlogPost,
} from './types';

import { DEFAULT_SETTINGS } from './defaults';
export { DEFAULT_SETTINGS };

/* ───────────────────────────────────────────────────────────────────────────
 * Lightweight server-side TTL cache + in-flight request coalescing.
 * Deduplicates simultaneous Supabase reads (layout + metadata + page) and
 * serves repeat navigations instantly. Cleared immediately whenever an admin
 * saves, publishes, deletes, or restores content via invalidateContentCache().
 * ─────────────────────────────────────────────────────────────────────────── */
const DEFAULT_TTL_MS = 60_000; // 60 seconds

interface CacheEntry {
  value: unknown;
  expiresAt: number;
}

const globalCache = globalThis as unknown as {
  __pentaContentCache?: Map<string, CacheEntry>;
  __pentaContentInflight?: Map<string, Promise<unknown>>;
  __pentaGeneratedTests?: Map<string, MockTest & { questions: MockTestQuestion[] }>;
};

function getGeneratedStore(): Map<string, MockTest & { questions: MockTestQuestion[] }> {
  if (!globalCache.__pentaGeneratedTests) {
    globalCache.__pentaGeneratedTests = new Map();
  }
  return globalCache.__pentaGeneratedTests;
}

export function rememberGeneratedMockTest(
  entry: MockTest & { questions: MockTestQuestion[] }
): void {
  const store = getGeneratedStore();
  if (store.size >= 100) {
    const oldest = store.keys().next().value;
    if (oldest) store.delete(oldest);
  }
  store.set(entry.slug, entry);
}

export function getRememberedGeneratedMockTest(
  slug: string
): (MockTest & { questions: MockTestQuestion[] }) | null {
  return getGeneratedStore().get(slug) ?? null;
}

function getCacheStore(): Map<string, CacheEntry> {
  if (!globalCache.__pentaContentCache) {
    globalCache.__pentaContentCache = new Map();
  }
  return globalCache.__pentaContentCache;
}

function getInflightStore(): Map<string, Promise<unknown>> {
  if (!globalCache.__pentaContentInflight) {
    globalCache.__pentaContentInflight = new Map();
  }
  return globalCache.__pentaContentInflight;
}

export function invalidateContentCache(prefix?: string): void {
  const store = getCacheStore();
  const inflight = getInflightStore();
  if (!prefix) {
    store.clear();
    inflight.clear();
    return;
  }
  store.forEach((_v, key) => {
    if (key.startsWith(prefix)) store.delete(key);
  });
  inflight.forEach((_v, key) => {
    if (key.startsWith(prefix)) inflight.delete(key);
  });
}

async function cachedQuery<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs: number = DEFAULT_TTL_MS
): Promise<T> {
  const store = getCacheStore();
  const hit = store.get(key);
  if (hit && hit.expiresAt > Date.now()) {
    return hit.value as T;
  }

  const inflight = getInflightStore();
  const existing = inflight.get(key);
  if (existing) {
    return existing as Promise<T>;
  }

  const promise = fetcher()
    .then((result) => {
      store.set(key, { value: result, expiresAt: Date.now() + ttlMs });
      inflight.delete(key);
      return result;
    })
    .catch((err) => {
      inflight.delete(key);
      throw err;
    });

  inflight.set(key, promise);
  return promise;
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  if (!isSupabaseConfigured()) return DEFAULT_SETTINGS;
  return cachedQuery('site_settings', async () => {
    try {
      const { data } = await getSupabase()
        .from('site_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();
      return {
        ...DEFAULT_SETTINGS,
        ...(data ?? {}),
        brand_colors: {
          ...DEFAULT_SETTINGS.brand_colors!,
          ...((data?.brand_colors as Record<string, string>) ?? {}),
        },
      } as SiteSettings;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
});

export async function getHomepageSections(options?: {
  previewDraft?: boolean;
}): Promise<HomepageSection[]> {
  if (!isSupabaseConfigured()) return FALLBACK_HOMEPAGE_SECTIONS;

  if (options?.previewDraft && isAdminDbConfigured()) {
    try {
      const { data } = await getSupabaseAdmin()
        .from('homepage_sections')
        .select('*')
        .order('sort_order');
      if (data && data.length > 0) {
        return (data as HomepageSection[])
          .map((s) => ({
            ...s,
            title: s.draft_title ?? s.title,
            content: (s.draft_content as Record<string, unknown>) ?? s.content,
            is_visible: s.draft_is_visible ?? s.is_visible,
            sort_order: s.draft_sort_order ?? s.sort_order,
          }))
          .sort((a, b) => a.sort_order - b.sort_order);
      }
    } catch {
      return FALLBACK_HOMEPAGE_SECTIONS;
    }
  }

  return cachedQuery('homepage_sections', async () => {
    try {
      const { data } = await getSupabase()
        .from('homepage_sections')
        .select('*')
        .order('sort_order');
      if (!data || data.length === 0) return FALLBACK_HOMEPAGE_SECTIONS;
      return data as HomepageSection[];
    } catch {
      return FALLBACK_HOMEPAGE_SECTIONS;
    }
  });
}

export const getTicker = cache(async (): Promise<TickerConfig | null> => {
  if (!isSupabaseConfigured()) return FALLBACK_TICKER;
  return cachedQuery('website_ticker', async () => {
    try {
      const { data } = await getSupabase()
        .from('website_ticker')
        .select('*')
        .eq('id', 1)
        .maybeSingle();
      return (data ?? FALLBACK_TICKER) as TickerConfig;
    } catch {
      return FALLBACK_TICKER;
    }
  });
});

export const getDestinations = cache(async (): Promise<Destination[]> => {
  if (!isSupabaseConfigured()) return FALLBACK_DESTINATIONS;
  return cachedQuery('destinations:all', async () => {
    try {
      const { data } = await getSupabase()
        .from('destinations')
        .select('*')
        .eq('is_published', true)
        .order('sort_order');
      if (!data || data.length === 0) return FALLBACK_DESTINATIONS;
      return data as Destination[];
    } catch {
      return FALLBACK_DESTINATIONS;
    }
  });
});

export async function getDestinationBySlug(slug: string): Promise<Destination | null> {
  if (!isSupabaseConfigured()) {
    return FALLBACK_DESTINATIONS.find((d) => d.slug === slug) ?? null;
  }
  return cachedQuery(`destinations:slug:${slug}`, async () => {
    try {
      const { data } = await getSupabase()
        .from('destinations')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();
      if (data) return data as Destination;
      return null;
    } catch {
      return FALLBACK_DESTINATIONS.find((d) => d.slug === slug) ?? null;
    }
  });
}

export async function getUniversities(options?: {
  featuredOnly?: boolean;
  destinationId?: string;
}): Promise<University[]> {
  if (!isSupabaseConfigured()) return [];
  const cacheKey = `universities:${options?.featuredOnly ? 'feat' : 'all'}:${options?.destinationId ?? 'any'}`;
  return cachedQuery(cacheKey, async () => {
    try {
      let query = getSupabase()
        .from('universities')
        .select('*, destination:destination_id (id, name, slug, flag_emoji)')
        .eq('is_published', true)
        .order('name');
      if (options?.featuredOnly) query = query.eq('is_featured', true);
      if (options?.destinationId) query = query.eq('destination_id', options.destinationId);
      const { data } = await query;
      return (data ?? []) as University[];
    } catch {
      return [];
    }
  });
}

export async function getUniversityBySlug(slug: string): Promise<University | null> {
  if (!isSupabaseConfigured()) return null;
  return cachedQuery(`universities:slug:${slug}`, async () => {
    try {
      const { data } = await getSupabase()
        .from('universities')
        .select('*, destination:destination_id (id, name, slug, flag_emoji)')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();
      return (data ?? null) as University | null;
    } catch {
      return null;
    }
  });
}

export const getCourses = cache(async (): Promise<Course[]> => {
  if (!isSupabaseConfigured()) return FALLBACK_COURSES;
  return cachedQuery('courses:all', async () => {
    try {
      const { data } = await getSupabase()
        .from('courses')
        .select('*')
        .eq('is_published', true)
        .order('sort_order');
      if (!data || data.length === 0) return FALLBACK_COURSES;
      return data as Course[];
    } catch {
      return FALLBACK_COURSES;
    }
  });
});

export async function getCourseBySlug(slug: string): Promise<Course | null> {
  if (!isSupabaseConfigured()) {
    return FALLBACK_COURSES.find((c) => c.slug === slug) ?? null;
  }
  return cachedQuery(`courses:slug:${slug}`, async () => {
    try {
      const { data } = await getSupabase()
        .from('courses')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();
      return (data ?? null) as Course | null;
    } catch {
      return FALLBACK_COURSES.find((c) => c.slug === slug) ?? null;
    }
  });
}

export async function getScholarships(options?: { country?: string }): Promise<Scholarship[]> {
  if (!isSupabaseConfigured()) return [];
  const cacheKey = `scholarships:${options?.country?.toLowerCase() ?? 'all'}`;
  return cachedQuery(cacheKey, async () => {
    try {
      let query = getSupabase()
        .from('scholarships')
        .select('*')
        .eq('is_published', true)
        .order('last_updated', { ascending: false });
      if (options?.country) {
        query = query.ilike('country', options.country);
      }
      const { data } = await query;
      return (data ?? []) as Scholarship[];
    } catch {
      return [];
    }
  });
}

export async function getScholarshipBySlug(slug: string): Promise<Scholarship | null> {
  if (!isSupabaseConfigured()) return null;
  return cachedQuery(`scholarships:slug:${slug}`, async () => {
    try {
      const { data } = await getSupabase()
        .from('scholarships')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();
      return (data ?? null) as Scholarship | null;
    } catch {
      return null;
    }
  });
}

export const getServices = cache(async (): Promise<Service[]> => {
  if (!isSupabaseConfigured()) return FALLBACK_SERVICES;
  return cachedQuery('services:all', async () => {
    try {
      const { data } = await getSupabase()
        .from('services')
        .select('*')
        .eq('is_published', true)
        .order('sort_order');
      if (!data || data.length === 0) return FALLBACK_SERVICES;
      return data as Service[];
    } catch {
      return FALLBACK_SERVICES;
    }
  });
});

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  if (!isSupabaseConfigured()) {
    return FALLBACK_SERVICES.find((s) => s.slug === slug) ?? null;
  }
  return cachedQuery(`services:slug:${slug}`, async () => {
    try {
      const { data } = await getSupabase()
        .from('services')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();
      return (data ?? null) as Service | null;
    } catch {
      return FALLBACK_SERVICES.find((s) => s.slug === slug) ?? null;
    }
  });
}

export const getPublishedTestimonials = cache(async (): Promise<Testimonial[]> => {
  if (!isSupabaseConfigured()) return [];
  return cachedQuery('testimonials:all', async () => {
    try {
      const { data } = await getSupabase()
        .from('testimonials')
        .select('*')
        .eq('is_published', true)
        .order('sort_order');
      return (data ?? []) as Testimonial[];
    } catch {
      return [];
    }
  });
});

export async function getPageBySlug(
  slug: string,
  options?: { previewDraft?: boolean }
): Promise<PageContent | null> {
  if (!isSupabaseConfigured()) return FALLBACK_PAGES[slug] ?? null;

  if (options?.previewDraft && isAdminDbConfigured()) {
    try {
      const { data } = await getSupabaseAdmin()
        .from('pages_content')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();
      if (data) {
        const row = data as PageContent;
        return {
          ...row,
          content: (row.draft_content as Record<string, unknown>) ?? row.content,
        };
      }
    } catch {
      return FALLBACK_PAGES[slug] ?? null;
    }
  }

  return cachedQuery(`pages:slug:${slug}`, async () => {
    try {
      const { data } = await getSupabase()
        .from('pages_content')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();
      if (data) return data as PageContent;
      return FALLBACK_PAGES[slug] ?? null;
    } catch {
      return FALLBACK_PAGES[slug] ?? null;
    }
  });
}

export async function getMockTests(examType?: 'IELTS' | 'PTE'): Promise<MockTest[]> {
  const fallback = FALLBACK_MOCK_TESTS.filter(
    (t) => !examType || t.exam_type === examType
  ).map((t) => ({
    ...t,
    question_count: t.questions.length,
  }));

  if (!isSupabaseConfigured()) return fallback;
  return cachedQuery(`mock_tests:${examType ?? 'all'}`, async () => {
    try {
      let query = getSupabase()
        .from('mock_tests')
        .select('*')
        .eq('is_published', true)
        .not('slug', 'like', 'ai-gen-%')
        .order('sort_order');
      if (examType) query = query.eq('exam_type', examType);
      const { data } = await query;
      if (!data || data.length === 0) return fallback;
      return data as MockTest[];
    } catch {
      return fallback;
    }
  });
}

/**
 * Returns a mock test and its questions WITHOUT correct_answer / explanation
 * so answers cannot be inspected in browser DevTools before submission.
 */
export async function getMockTestForAttempt(
  slug: string
): Promise<{ test: MockTest; questions: MockTestQuestion[] } | null> {
  const fallbackMatch =
    FALLBACK_MOCK_TESTS.find((t) => t.slug === slug) ??
    getRememberedGeneratedMockTest(slug);

  if (isAdminDbConfigured()) {
    return cachedQuery(`mock_test_attempt:${slug}`, async () => {
      try {
        const db = getSupabaseAdmin();
        const { data: test } = await db
          .from('mock_tests')
          .select('*')
          .eq('slug', slug)
          .eq('is_published', true)
          .maybeSingle();
        if (test) {
          const { data: questions } = await db
            .from('mock_test_questions')
            .select('id, test_id, section_index, question_number, question_type, prompt, options, points')
            .eq('test_id', test.id)
            .order('question_number');
          return {
            test: test as MockTest,
            questions: (questions ?? []) as MockTestQuestion[],
          };
        }
      } catch {
        // fall through
      }
      if (!fallbackMatch) return null;
      return buildFallbackAttempt(fallbackMatch);
    });
  }

  if (!fallbackMatch) return null;
  return buildFallbackAttempt(fallbackMatch);
}

function buildFallbackAttempt(
  fallbackMatch: (typeof FALLBACK_MOCK_TESTS)[number]
): { test: MockTest; questions: MockTestQuestion[] } {
  return {
    test: {
      id: fallbackMatch.id,
      slug: fallbackMatch.slug,
      exam_type: fallbackMatch.exam_type,
      category: fallbackMatch.category,
      title: fallbackMatch.title,
      description: fallbackMatch.description,
      instructions: fallbackMatch.instructions,
      duration_minutes: fallbackMatch.duration_minutes,
      difficulty: fallbackMatch.difficulty,
      sections: fallbackMatch.sections,
      is_published: fallbackMatch.is_published,
      is_sample: fallbackMatch.is_sample,
      sort_order: fallbackMatch.sort_order,
      question_count: fallbackMatch.questions.length,
    },
    questions: fallbackMatch.questions.map((q) => ({
      id: q.id,
      test_id: q.test_id,
      section_index: q.section_index,
      question_number: q.question_number,
      question_type: q.question_type,
      prompt: q.prompt,
      options: q.options,
      points: q.points,
    })),
  };
}

/**
 * Server-only helper returning full questions INCLUDING correct_answer & explanation
 * for grading submitted attempts.
 */
export async function getMockTestWithAnswerKey(
  slug: string
): Promise<{ test: MockTest; questions: MockTestQuestion[]; fromDb: boolean } | null> {
  if (isAdminDbConfigured()) {
    try {
      const db = getSupabaseAdmin();
      const { data: test } = await db
        .from('mock_tests')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();
      if (test) {
        const { data: questions } = await db
          .from('mock_test_questions')
          .select('*')
          .eq('test_id', test.id)
          .order('question_number');
        return {
          test: test as MockTest,
          questions: (questions ?? []) as MockTestQuestion[],
          fromDb: true,
        };
      }
    } catch {
      // fall through
    }
  }

  const fallbackMatch =
    FALLBACK_MOCK_TESTS.find((t) => t.slug === slug) ??
    getRememberedGeneratedMockTest(slug);
  if (!fallbackMatch) return null;
  return {
    test: fallbackMatch,
    questions: fallbackMatch.questions,
    fromDb: false,
  };
}

export const getBlogPosts = cache(async (): Promise<BlogPost[]> => {
  if (!isSupabaseConfigured()) return FALLBACK_BLOG_POSTS;
  return cachedQuery('blog_posts:all', async () => {
    try {
      const { data } = await getSupabase()
        .from('blog_posts')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false });
      if (!data || data.length === 0) return FALLBACK_BLOG_POSTS;
      return data as BlogPost[];
    } catch {
      return FALLBACK_BLOG_POSTS;
    }
  });
});

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  if (!isSupabaseConfigured()) {
    return FALLBACK_BLOG_POSTS.find((p) => p.slug === slug) ?? null;
  }
  return cachedQuery(`blog_posts:slug:${slug}`, async () => {
    try {
      const { data } = await getSupabase()
        .from('blog_posts')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();
      if (data) return data as BlogPost;
      return FALLBACK_BLOG_POSTS.find((p) => p.slug === slug) ?? null;
    } catch {
      return FALLBACK_BLOG_POSTS.find((p) => p.slug === slug) ?? null;
    }
  });
}
