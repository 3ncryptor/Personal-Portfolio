import type { Book, SubjectSlug } from '../schema'

/** A book as the Kindle sees it: the shelf data plus what the device needs to draw it. */
export interface KindleBook {
  readonly slug: string
  readonly title: string
  /** Shorter title for tight places (series covers, lists). */
  readonly shortTitle: string
  readonly author: string
  readonly subject: SubjectSlug
  readonly subjectName: string
  readonly status: Book['status']
  readonly marks: Book['marks']
  readonly series: Book['series']
  readonly pages: number
  readonly published: string | undefined
  /** Path to the local cover image, or null for a designed cover. */
  readonly cover: string | null
  readonly about: string
  readonly aboutAuthor: string
  readonly note: string | undefined
  /** On the owner's "If you read one" list, with an optional reason. */
  readonly pick: { readonly why: string | undefined } | undefined
  readonly progress: number | undefined
  readonly order: number
}

export type CollectionKind = 'subject' | 'series' | 'list'

export interface Collection {
  readonly id: string
  readonly name: string
  readonly kind: CollectionKind
  /** Book slugs in reading order. */
  readonly books: readonly string[]
}
