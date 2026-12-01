import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const poems = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/poems' }),
  schema: z.object({
    order: z.number().int().positive(),
    slug: z.string(),
    title: z.string(),
    reading: z.string(),
    title_en: z.string().default(''),
    starred: z.boolean().default(false),
    chars: z.number().int(),
    source_id: z.string(),
    notes: z.array(z.string()).default([]),
    translation_en: z.array(z.string()).default([]),
    cues: z.array(z.tuple([z.number(), z.number()])).default([]),
  }),
});

export const collections = { poems };
