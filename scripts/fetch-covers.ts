/**
 * Fetches book covers for the Shelf once, from Open Library (https://openlibrary.org/dev/docs/api/covers),
 * and stores them as local WebP files under public/images/shelf/. The site serves its own copies,
 * so visitors never call Open Library. Re-run after adding books; existing covers are kept unless
 * --force is passed.
 *
 *   node --experimental-strip-types scripts/fetch-covers.ts [--force]
 *
 * Only book titles, authors and ISBNs are sent. Results (found, missing, page counts) are printed
 * so a person can check each match before committing.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import sharp from 'sharp'

import { books } from '../content/shelf.ts'

const OUT_DIR = path.join(process.cwd(), 'public', 'images', 'shelf')
const WIDTH = 360
const QUALITY = 78
const DELAY_MS = 400
const USER_AGENT = 'PortfolioShelfCovers/1.0 (static site build script)'

interface SearchDoc {
  readonly title?: string
  readonly author_name?: readonly string[]
  readonly cover_i?: number
  readonly number_of_pages_median?: number
  readonly first_publish_year?: number
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } })
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  return res.json()
}

async function getImage(url: string): Promise<Buffer | null> {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } })
  if (!res.ok) return null
  const buf = Buffer.from(await res.arrayBuffer())
  // Open Library returns a 1x1 placeholder when it has no cover.
  return buf.length > 2000 ? buf : null
}

async function search(title: string, author: string): Promise<SearchDoc | null> {
  const params = new URLSearchParams({
    title,
    author,
    fields: 'title,author_name,cover_i,number_of_pages_median,first_publish_year',
    limit: '5'
  })
  const data = (await getJson(`https://openlibrary.org/search.json?${params}`)) as {
    docs?: SearchDoc[]
  }
  return data.docs?.find((d) => d.cover_i) ?? null
}

async function main() {
  const force = process.argv.includes('--force')
  mkdirSync(OUT_DIR, { recursive: true })
  const report: Record<string, unknown>[] = []
  for (const book of books) {
    const file = path.join(OUT_DIR, `${book.slug}.webp`)
    if (book.cover?.skip) {
      report.push({ slug: book.slug, status: 'designed cover' })
      continue
    }
    if (existsSync(file) && !force) {
      report.push({ slug: book.slug, status: 'kept' })
      continue
    }
    try {
      const query = book.cover?.query ?? book.title
      const author = book.cover?.author ?? book.author
      const doc = book.cover?.isbn ? null : await search(query, author)
      const url = book.cover?.isbn
        ? `https://covers.openlibrary.org/b/isbn/${book.cover.isbn}-L.jpg?default=false`
        : doc?.cover_i
          ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
          : null
      const image = url ? await getImage(url) : null
      if (!image) {
        report.push({ slug: book.slug, status: 'missing' })
      } else {
        const webp = await sharp(image)
          .resize({ width: WIDTH })
          .webp({ quality: QUALITY })
          .toBuffer()
        writeFileSync(file, webp)
        report.push({
          slug: book.slug,
          status: 'saved',
          matched: doc
            ? `${doc.title} / ${doc.author_name?.join(', ')}`
            : `isbn ${book.cover?.isbn}`,
          pages: doc?.number_of_pages_median,
          year: doc?.first_publish_year,
          kb: Math.round(webp.length / 1024)
        })
      }
    } catch (error) {
      report.push({ slug: book.slug, status: 'error', error: String(error) })
    }
    await wait(DELAY_MS)
  }
  console.table(report)
}

await main()
