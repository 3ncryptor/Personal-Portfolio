import type { Metadata } from 'next'
import { IBM_Plex_Serif } from 'next/font/google'

import { getSettings } from '@/features/settings/queries'
import { Kindle } from '@/features/shelf/components/kindle/Kindle'
import { collectionsFrom, isReading } from '@/features/shelf/kindle/library'
import { getKindleLibrary } from '@/features/shelf/queries'
import { SUBJECTS } from '@/features/shelf/schema'
import { siteUrl } from '@/lib/site'

export const metadata: Metadata = {
  title: 'The Shelf',
  description: 'Every book I have read or am reading, on a Kindle you can pick up and browse.',
  alternates: { canonical: '/shelf' }
}

/** The reading font on the device; loaded only on this page. */
const plexSerif = IBM_Plex_Serif({
  subsets: ['latin'],
  weight: ['400', '600'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap'
})

/** S6 The Shelf (buildPlan §8.0.9.1): the whole library on a Kindle. */
export default async function ShelfPage() {
  const [books, settings] = await Promise.all([getKindleLibrary(), getSettings()])
  const collections = collectionsFrom(books, SUBJECTS)
  const reading = books.filter(isReading).length
  const firstName = settings.name.split(' ')[0] ?? settings.name

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${settings.name}'s shelf`,
    url: `${siteUrl()}/shelf`,
    numberOfItems: books.length,
    itemListElement: books.map((b, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Book',
        name: b.title,
        author: { '@type': 'Person', name: b.author },
        description: b.about,
        ...(b.pages ? { numberOfPages: b.pages } : {})
      }
    }))
  }

  return (
    <section className={`col page shelf-page ${plexSerif.variable}`} aria-labelledby="shelf-title">
      <p className="label">The Shelf</p>
      <h1 id="shelf-title" className="page-title">
        Every book I’ve read, on a Kindle you can actually pick up. Irodov is in there. I’m still
        not over it.
      </h1>
      <p className="shelf-stat">
        {books.length} books{reading > 0 ? ` · reading ${reading}` : ''}
      </p>

      <Kindle books={books} collections={collections} deviceName={`${firstName}’s Kindle`} />

      {/* The same library as plain text, for search engines and screen readers. */}
      <div className="visually-hidden">
        <h2>All books</h2>
        <ul>
          {books.map((b) => (
            <li key={b.slug}>
              <p>
                {b.title} by {b.author}
                {b.published ? ` (${b.published})` : ''}
              </p>
              <p>{b.about}</p>
              <p>{b.aboutAuthor}</p>
            </li>
          ))}
        </ul>
      </div>
      <p className="shelf-credit">Book covers from Open Library.</p>
      <script
        type="application/ld+json"
        // JSON.stringify of our own data; `<` is escaped so it cannot close the tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </section>
  )
}
