import { z } from 'zod'

export const SUBJECTS = [
  { slug: 'business', name: 'Business' },
  { slug: 'mind', name: 'Mind and strategy' },
  { slug: 'fiction', name: 'Fiction' },
  { slug: 'physics', name: 'Physics' },
  { slug: 'mathematics', name: 'Mathematics' }
] as const
export type SubjectSlug = (typeof SUBJECTS)[number]['slug']

/** A book on the Shelf (buildPlan §8.10, §11 `books`). */
export const bookSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  author: z.string().min(1),
  subject: z.enum(SUBJECTS.map((s) => s.slug) as [SubjectSlug, ...SubjectSlug[]]),
  status: z.enum(['reading', 'finished', 'rereading', 'want']),
  /** Quiet marks on the row. "solved" is for problem books worked through cover to cover. */
  marks: z.array(z.enum(['reread', 'favourite', 'solved'])).default([]),
  /** The owner's note, shown when the row opens. */
  note: z.string().optional(),
  /** On the "If you read one" list; `why` is one line in the owner's words. */
  handToStranger: z.object({ why: z.string().optional() }).optional(),
  order: z.number().int()
})

export type Book = z.infer<typeof bookSchema>
export type BookInput = z.input<typeof bookSchema>
