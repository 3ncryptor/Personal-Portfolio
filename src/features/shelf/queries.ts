import { books } from '@content/shelf'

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
