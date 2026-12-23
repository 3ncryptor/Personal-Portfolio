import Link from 'next/link'

import type { PostSummary } from '../schema'
import { PostPoster } from './PostPoster'

const DATE = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })

/** S1.4 / S4: one card per post, each with a poster made from that post; the newest is wide. */
export function WritingCards({
  posts,
  heading: Heading = 'h3'
}: {
  readonly posts: readonly PostSummary[]
  readonly heading?: 'h2' | 'h3'
}) {
  return (
    <div className="wcards">
      {posts.map((p) => (
        <Link
          key={p.slug}
          href={`/writing/${p.slug}`}
          className="wcard pressable"
          data-cursor={`Read · ${p.readingMinutes} min`}
        >
          <PostPoster poster={p.poster} title={p.title} kicker={p.kicker} />
          <div className="wcard-body">
            <p className="wcard-meta">
              {p.type} · <time dateTime={p.date.toISOString()}>{DATE.format(p.date)}</time> ·{' '}
              {p.readingMinutes} min
            </p>
            <Heading className="wcard-title">
              {p.title}
              <span className="proj-arrow" aria-hidden="true">
                →
              </span>
            </Heading>
            <p className="wcard-dek">{p.dek}</p>
          </div>
        </Link>
      ))}
    </div>
  )
}
