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
  /** Shorter title for tight places, e.g. "Goblet of Fire" in a series. */
  spineTitle: z.string().min(1).optional(),
  author: z.string().min(1),
  subject: z.enum(SUBJECTS.map((s) => s.slug) as [SubjectSlug, ...SubjectSlug[]]),
  status: z.enum(['reading', 'finished', 'rereading', 'want']),
  /** Part of a series: the spines match and carry their number. */
  series: z.object({ name: z.string().min(1), number: z.number().int().positive() }).optional(),
  /** How to find the cover on Open Library when title and author are not enough. */
  cover: z
    .object({
      isbn: z
        .string()
        .regex(/^[0-9X]{10,13}$/)
        .optional(),
      query: z.string().optional(),
      author: z.string().optional(),
      /** Open Library has no usable cover: use the designed one. */
      skip: z.literal(true).optional()
    })
    .optional(),
  /** When it first came out: a year, or a period for old texts. */
  published: z.string().min(1).optional(),
  /** About the book, in this site's own words (2–3 sentences). */
  about: z.string().min(1),
  /** About the author (1–2 sentences). */
  aboutAuthor: z.string().min(1),
  /** Percent read, for books being read. Shown on Home and the lock screen. */
  progress: z.number().min(0).max(100).optional(),
  /** Page count: used for "typical time to read". */
  pages: z.number().int().positive().optional(),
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
