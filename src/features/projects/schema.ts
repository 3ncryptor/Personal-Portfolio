import { z } from 'zod'

export const PROJECT_STAGES = ['live', 'beta', 'building', 'archived'] as const

/** A project (buildPlan §8.5, §11 `projects`). The page body (Markdown) arrives with the pipeline. */
export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  /** One sentence from the user's side: what it is and what it does (the card line). */
  tagline: z.string().min(1).max(160),
  /** Two or three sentences for cards and the page lead. */
  summary: z.string().min(1).max(480),
  kind: z.string().min(1),
  /** The context line under the name, e.g. "DevClub × Rishihood University · Web". */
  context: z.string().min(1).optional(),
  /** My part, in one line. Never claim the whole thing when it was a team. */
  role: z.string().min(1).max(140),
  stage: z.enum(PROJECT_STAGES),
  year: z.number().int().min(2020).max(2100),
  stack: z.array(z.string().min(1)).min(1).max(6),
  openSource: z.boolean(),
  links: z.object({
    live: z.url().optional(),
    github: z.url().optional(),
    npm: z.url().optional()
  }),
  featured: z.boolean(),
  order: z.number().int()
})

export type Project = z.infer<typeof projectSchema>
export type ProjectStage = (typeof PROJECT_STAGES)[number]
