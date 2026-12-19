import type { ZodSchema } from 'zod';
import {
  blogPostSchema,
  courseSchema,
  destinationSchema,
  pageContentSchema,
  scholarshipSchema,
  serviceSchema,
  testimonialSchema,
  universitySchema,
} from '@/lib/validation';

export interface ResourceConfig {
  table: string;
  select: string;
  orderBy: string;
  ascending: boolean;
  schema?: ZodSchema;
  entityType: string;
  labelField: string;
  revalidatePaths: string[];
  hasSlug?: boolean;
}

export const RESOURCE_CONFIGS: Record<string, ResourceConfig> = {
  destinations: {
    table: 'destinations',
    select: '*',
    orderBy: 'sort_order',
    ascending: true,
    schema: destinationSchema,
    entityType: 'destination',
    labelField: 'name',
    revalidatePaths: ['/', '/destinations'],
    hasSlug: true,
  },
  universities: {
    table: 'universities',
    select: '*, destination:destination_id (id, name, slug, flag_emoji)',
    orderBy: 'name',
    ascending: true,
    schema: universitySchema,
    entityType: 'university',
    labelField: 'name',
    revalidatePaths: ['/', '/universities', '/destinations'],
    hasSlug: true,
  },
  courses: {
    table: 'courses',
    select: '*',
    orderBy: 'sort_order',
    ascending: true,
    schema: courseSchema,
    entityType: 'course',
    labelField: 'name',
    revalidatePaths: ['/', '/courses'],
    hasSlug: true,
  },
  scholarships: {
    table: 'scholarships',
    select: '*',
    orderBy: 'last_updated',
    ascending: false,
    schema: scholarshipSchema,
    entityType: 'scholarship',
    labelField: 'title',
    revalidatePaths: ['/', '/scholarships'],
    hasSlug: true,
  },
  services: {
    table: 'services',
    select: '*',
    orderBy: 'sort_order',
    ascending: true,
    schema: serviceSchema,
    entityType: 'service',
    labelField: 'title',
    revalidatePaths: ['/', '/services'],
    hasSlug: true,
  },
  testimonials: {
    table: 'testimonials',
    select: '*',
    orderBy: 'sort_order',
    ascending: true,
    schema: testimonialSchema,
    entityType: 'testimonial',
    labelField: 'student_name',
    revalidatePaths: ['/'],
    hasSlug: false,
  },
  pages: {
    table: 'pages_content',
    select: '*',
    orderBy: 'slug',
    ascending: true,
    schema: pageContentSchema,
    entityType: 'page',
    labelField: 'title',
    revalidatePaths: [
      '/about',
      '/contact',
      '/privacy-policy',
      '/terms',
      '/cookie-policy',
      '/ai-disclaimer',
      '/study-guidance-disclaimer',
    ],
    hasSlug: true,
  },
  blog: {
    table: 'blog_posts',
    select: '*',
    orderBy: 'created_at',
    ascending: false,
    schema: blogPostSchema,
    entityType: 'blog_post',
    labelField: 'title',
    revalidatePaths: ['/blog'],
    hasSlug: true,
  },
  enquiries: {
    table: 'contact_enquiries',
    select: '*',
    orderBy: 'created_at',
    ascending: false,
    entityType: 'enquiry',
    labelField: 'name',
    revalidatePaths: [],
    hasSlug: false,
  },
};
