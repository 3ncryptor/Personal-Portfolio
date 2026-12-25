import { existsSync } from 'node:fs'
import path from 'node:path'

import { books } from '@content/shelf'

import type { KindleBook } from './kindle/types'
import { type Book, bookSchema, SUBJECTS, type SubjectSlug } from './schema'

const all = (): Book[] =>
  bookSchema
    .array()
    .parse(books)
    .toSorted((a, b) => a.order - b.order)

export interface ShelfFilter {
  status?: Book['status']
  subject?: SubjectSlug
}

/** A book's cover image path, when one has been fetched (scripts/fetch-covers.ts). */
function coverOf(slug: string): string | undefined {
  return existsSync(path.join(COVER_DIR, `${slug}.webp`)) ? `/images/shelf/${slug}.webp` : undefined
}

/** What is being read now, with each book's cover when there is one (home "Reading now"). */
export async function getReadingNow(): Promise<
  { title: string; author: string; cover?: string | undefined }[]
> {
  return Promise.resolve(
    all()
      .filter((b) => b.status === 'reading')
      .map((b) => ({ title: b.title, author: b.author, cover: coverOf(b.slug) }))
  )
}

/** Books in shelf order (D35). */
export async function getShelf(filter: ShelfFilter = {}): Promise<Book[]> {
  return Promise.resolve(
    all().filter(
      (b) =>
        (filter.status === undefined || b.status === filter.status) &&
        (filter.subject === undefined || b.subject === filter.subject)
    )
  )
}

/** The Shelf grouped by subject, empty subjects left out. */
export async function getShelfBySubject(): Promise<
  { slug: SubjectSlug; name: string; books: Book[] }[]
> {
  const list = all()
  return Promise.resolve(
    SUBJECTS.map((s) => ({ ...s, books: list.filter((b) => b.subject === s.slug) })).filter(
      (g) => g.books.length > 0
    )
  )
}

/** Covers fetched once by scripts/fetch-covers.ts and served from /public. */
const COVER_DIR = path.join(process.cwd(), 'public', 'images', 'shelf')

/** The whole library as the Kindle on /shelf needs it (buildPlan §8.0.9.1). */
export async function getKindleLibrary(): Promise<KindleBook[]> {
  const subjectName = new Map<string, string>(SUBJECTS.map((s) => [s.slug, s.name]))
  return Promise.resolve(
    all().map((b) => ({
      slug: b.slug,
      title: b.title,
      shortTitle: b.spineTitle ?? b.title,
      author: b.author,
      subject: b.subject,
      subjectName: subjectName.get(b.subject) ?? b.subject,
      status: b.status,
      marks: b.marks,
      series: b.series,
      pages: b.pages ?? 300,
      published: b.published,
      cover: coverOf(b.slug) ? `/images/shelf/${b.slug}.webp` : null,
      about: b.about,
      aboutAuthor: b.aboutAuthor,
      note: b.note,
      pick: b.handToStranger ? { why: b.handToStranger.why } : undefined,
      progress: b.progress,
      order: b.order
    }))
  )
}
