/**
 * What "opening a book" shows. We cannot show a book's real text, so each book carries its own
 * short edition: a title page, about the book, about the author, the owner's notes and details.
 * Progress maths follow the Kindle: page, time left in chapter, time left in book, location.
 */
import {
  formatDuration,
  MARK_LABEL,
  STATUS_LABEL,
  typicalMinutes,
  WORDS_PER_MINUTE
} from './library'
import type { KindleBook } from './types'

export type Block =
  | { readonly kind: 'p'; readonly text: string }
  | { readonly kind: 'list'; readonly items: readonly string[] }
  | { readonly kind: 'meta'; readonly rows: readonly (readonly [string, string])[] }

export interface Chapter {
  readonly id: string
  readonly title: string
  readonly blocks: readonly Block[]
}

/** Kindle locations are roughly 128 characters each. */
export const CHARS_PER_LOCATION = 128

export function buildChapters(book: KindleBook): Chapter[] {
  const marks = book.marks.map((m) => MARK_LABEL[m])
  const notes: Block[] = [
    ...(book.note ? [{ kind: 'p', text: book.note } as const] : []),
    ...(marks.length > 0 ? [{ kind: 'list', items: marks } as const] : []),
    ...(book.pick
      ? [
          {
            kind: 'p',
            text: `One I’d hand to a stranger${book.pick.why ? `: ${book.pick.why}` : '.'}`
          } as const
        ]
      : [])
  ]
  const details: [string, string][] = [
    ['Author', book.author],
    ...(book.published ? [['First published', book.published] as [string, string]] : []),
    ['Length', `${book.pages.toLocaleString('en-IN')} pages`],
    ['Typical time to read', formatDuration(typicalMinutes(book.pages))],
    ['Shelved under', book.subjectName],
    ...(book.series
      ? [['Series', `${book.series.name}, book ${book.series.number}`] as [string, string]]
      : []),
    ['Status', STATUS_LABEL[book.status]]
  ]
  return [
    { id: 'about', title: 'About this book', blocks: [{ kind: 'p', text: book.about }] },
    { id: 'author', title: 'About the author', blocks: [{ kind: 'p', text: book.aboutAuthor }] },
    {
      id: 'notes',
      title: 'My notes',
      blocks: notes.length > 0 ? notes : [{ kind: 'p', text: 'Nothing written here yet.' }]
    },
    { id: 'details', title: 'Details', blocks: [{ kind: 'meta', rows: details }] }
  ]
}

const blockText = (b: Block): string =>
  b.kind === 'p' ? b.text : b.kind === 'list' ? b.items.join(' ') : b.rows.flat().join(' ')

export function chapterText(chapter: Chapter): string {
  return [chapter.title, ...chapter.blocks.map(blockText)].join(' ')
}

export const countWords = (text: string): number => text.split(/\s+/).filter(Boolean).length

export type ProgressMode = 'page' | 'chapter' | 'book' | 'location' | 'none'
const MODES: readonly ProgressMode[] = ['page', 'chapter', 'book', 'location', 'none']

/** Tapping the bottom-left corner cycles the progress line, as on the device. */
export const nextProgressMode = (mode: ProgressMode): ProgressMode =>
  MODES[(MODES.indexOf(mode) + 1) % MODES.length] ?? 'page'

export interface Position {
  /** Current page, 0-based, and pages in the book at the current settings. */
  readonly page: number
  readonly pages: number
  /** First page of the next chapter (or `pages` in the last chapter). */
  readonly chapterEnd: number
  readonly words: number
  readonly chars: number
}

export const percentRead = (page: number, pages: number): number =>
  pages <= 0 ? 0 : Math.round(((page + 1) / pages) * 100)

const minutesFor = (pagesLeft: number, p: Position) =>
  (Math.max(0, pagesLeft) * (p.words / Math.max(1, p.pages))) / WORDS_PER_MINUTE

export function progressText(mode: ProgressMode, p: Position): string {
  switch (mode) {
    case 'page':
      return `Page ${p.page + 1} of ${p.pages}`
    case 'chapter':
      return `${formatDuration(minutesFor(p.chapterEnd - p.page - 1, p))} left in chapter`
    case 'book':
      return `${formatDuration(minutesFor(p.pages - p.page - 1, p))} left in book`
    case 'location': {
      const total = Math.max(1, Math.ceil(p.chars / CHARS_PER_LOCATION))
      const at = Math.max(1, Math.ceil(((p.page + 1) / Math.max(1, p.pages)) * total))
      return `Location ${at} of ${total}`
    }
    case 'none':
      return ''
  }
}
