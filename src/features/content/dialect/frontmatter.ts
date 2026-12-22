import { z } from 'zod'

/** Post front matter (buildPlan Appendix A.1). `date` is required for file-based posts until P7. */
export const frontMatterSchema = z.object({
  title: z.string().min(1),
  type: z.string().min(1),
  dek: z.string().min(1),
  date: z.coerce.date(),
  updated: z.coerce.date().optional(),
  kicker: z.string().optional(),
  topics: z.array(z.string().min(1)).default([]),
  accent: z.string().optional(),
  cover: z.string().optional(),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  project: z.string().optional(),
  visibility: z.enum(['public', 'unlisted']).default('public'),
  featured: z.boolean().default(false),
  archived: z.boolean().default(false),
  issue: z.number().int().positive().optional(),
  seo: z.object({ title: z.string().optional(), description: z.string().optional() }).optional()
})

export type FrontMatter = z.infer<typeof frontMatterSchema>
