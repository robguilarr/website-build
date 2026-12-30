import { defineCollection, type ImageFunction, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const seoSchemaWithoutImage = z.object({
  title: z.string(),
  description: z.string(),
  type: z.string().optional(),
  keywords: z.string().optional(),
  canonicalUrl: z.string().optional(),
  twitter: z
    .object({
      creator: z.string().optional(),
    })
    .optional(),
  robots: z.string().optional(),
});

const seoSchema = (image: ImageFunction) =>
  z
    .object({
      image: image().optional(),
    })
    .merge(seoSchemaWithoutImage);

const pageCollection = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/pages' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().optional(),
      intro: z.string().optional(),
      seo: seoSchema(image),
    }),
});

const linkCollection = defineCollection({
  loader: glob({ pattern: '**/[^_]*.yml', base: './src/content/links' }),
  schema: z.object({
    label: z.string(),
    name: z.string(),
    url: z.string(),
  }),
});

const jobCollection = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/jobs' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      company: z.string(),
      location: z.string(),
      start: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/), // YYYY-MM
      end: z
        .string()
        .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
        .optional(), // omit if currently working
      highlight: z.string().optional(),
      recognition: z.string().optional(),
      award: z.string().optional(),
      url: z.string(),
      images: z.array(image()).optional(),
    }),
});

const achievementCollection = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/achievements' }),
  schema: z.object({
    title: z.string(),
    year: z.number(),
    issuer: z.string(),
    url: z.string().optional(),
  }),
});

const volunteeringCollection = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/volunteering' }),
  schema: z.object({
    title: z.string(),
    year: z.number(),
    organization: z.string(),
    url: z.string().optional(),
  }),
});

const educationCollection = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/education' }),
  schema: z.object({
    title: z.string(),
    year: z.number().optional(),
    order: z.number().optional(),
    institution: z.string(),
    degree: z.string().optional(),
    url: z.string().optional(),
  }),
});

const languageCollection = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/languages' }),
  schema: z.object({
    title: z.string(),
    level: z.string(),
    order: z.number().optional(),
    certification: z.string().optional(),
    url: z.string().optional(),
  }),
});

const postCollection = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.date(),
      type: z.enum(['article', 'project']),
      repository: z.string().url().optional(),
      // Only for work published externally
      publication: z
        .object({ venue: z.string().min(1), url: z.string().url() })
        .optional(),
      image: image().optional(),
      seo: seoSchema(image),
    }),
});

export const collections = {
  pages: pageCollection,
  links: linkCollection,
  jobs: jobCollection,
  achievements: achievementCollection,
  volunteering: volunteeringCollection,
  education: educationCollection,
  languages: languageCollection,
  posts: postCollection,
};
