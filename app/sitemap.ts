import type { MetadataRoute } from 'next';
import {
  getBlogPosts,
  getCourses,
  getDestinations,
  getMockTests,
  getScholarships,
  getServices,
  getUniversities,
} from '@/lib/content';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const now = new Date();

  const staticRoutes = [
    '',
    '/about',
    '/destinations',
    '/universities',
    '/courses',
    '/scholarships',
    '/services',
    '/blog',
    '/contact',
    '/student-corner',
    '/student-corner/ielts',
    '/student-corner/pte',
    '/student-corner/writing',
    '/student-corner/speaking',
    '/student-corner/assistant',
    '/privacy-policy',
    '/terms',
    '/cookie-policy',
    '/ai-disclaimer',
    '/study-guidance-disclaimer',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  const [destinations, universities, courses, scholarships, services, mockTests, blogPosts] =
    await Promise.all([
      getDestinations(),
      getUniversities(),
      getCourses(),
      getScholarships(),
      getServices(),
      getMockTests(),
      getBlogPosts(),
    ]);

  const dynamicRoutes: MetadataRoute.Sitemap = [
    ...blogPosts.map((p) => ({
      url: `${baseUrl}/blog/${p.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...destinations.map((d) => ({
      url: `${baseUrl}/destinations/${d.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    })),
    ...universities.map((u) => ({
      url: `${baseUrl}/universities/${u.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    })),
    ...courses.map((c) => ({
      url: `${baseUrl}/courses/${c.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...scholarships.map((s) => ({
      url: `${baseUrl}/scholarships/${s.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    })),
    ...services.map((s) => ({
      url: `${baseUrl}/services/${s.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.75,
    })),
    ...mockTests.map((t) => ({
      url: `${baseUrl}/student-corner/${t.exam_type.toLowerCase()}/${t.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.65,
    })),
  ];

  return [...staticRoutes, ...dynamicRoutes];
}
