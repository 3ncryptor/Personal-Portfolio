import { z } from 'zod'

/** One entry on the experience rail (buildPlan §11 `experience`). */
export const experienceSchema = z.object({
  org: z.string().min(1),
  role: z.string().min(1),
  /** Years as written on the rail, e.g. "2024" and "now". */
  start: z.string().regex(/^\d{4}$/),
  end: z.union([z.string().regex(/^\d{4}$/), z.literal('now')]).optional(),
  kind: z.enum(['work', 'community', 'event']),
  /** Shown after the role, e.g. "President · Rishihood University". */
  place: z.string().min(1).optional(),
  note: z.string().max(240).optional(),
  order: z.number().int()
})

export type Experience = z.infer<typeof experienceSchema>
