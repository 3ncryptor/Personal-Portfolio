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
  /**
   * The demo in the project's brand reel (video/scripts/build-data.ts reads it): a full-page
   * screenshot of the live site, or terminal lines from its README ("$ " marks a command).
   */
  peek: z
    .discriminatedUnion('kind', [
      z.object({
        kind: z.literal('site'),
        image: z.string().regex(/^\/images\/projects\/[a-z0-9-]+\.webp$/),
        url: z.string().min(1)
      }),
      z.object({ kind: z.literal('terminal'), lines: z.array(z.string().min(1)).min(1).max(8) })
    ])
    .optional(),
  /** The brand reel (video/ renders it). Filled in by queries.ts when the files exist; never set by hand. */
  video: z.object({ src: z.string(), poster: z.string() }).optional(),
  /** Card media (video/ renders it). Filled in by queries.ts when the files exist; never set by hand. */
  media: z.object({ cover: z.string(), clip: z.string().optional() }).optional(),
  featured: z.boolean(),
  order: z.number().int()
})

export type Project = z.infer<typeof projectSchema>
export type ProjectStage = (typeof PROJECT_STAGES)[number]
