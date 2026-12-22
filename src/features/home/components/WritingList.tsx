import Link from 'next/link'

import type { PostSummary } from '@/features/posts/schema'

const DATE = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })

/** S1.4 / S4: post rows (title, type, date). Hover tint only: rows are a high-frequency target. */
export function WritingList({ posts }: { readonly posts: readonly PostSummary[] }) {
  return (
    <ul className="rows">
      {posts.map((p) => (
        <li key={p.slug}>
          <Link href={`/writing/${p.slug}`} className="row hover-tint" data-cursor="Read post">
            <span className="row-title">{p.title}</span>
            <span className="row-meta">
              {p.type} · <time dateTime={p.date.toISOString()}>{DATE.format(p.date)}</time>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
