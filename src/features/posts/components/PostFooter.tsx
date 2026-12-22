import Link from 'next/link'

import type { PostSummary } from '../schema'

interface PostFooterProps {
  readonly slug: string
  readonly newer: PostSummary | null
  readonly older: PostSummary | null
}

/** S5.4: previous and next post, the Markdown version, and a way to talk. */
export function PostFooter({ slug, newer, older }: PostFooterProps) {
  return (
    <footer className="post-foot">
      <p className="post-foot-md">
        <a href={`/writing/${slug}.md`} data-cursor="Markdown">
          View as Markdown
        </a>
      </p>
      {(newer ?? older) && (
        <nav className="post-pager" aria-label="More writing">
          {older ? (
            <Link
              href={`/writing/${older.slug}`}
              className="pager-card hover-tint"
              data-cursor="Read older"
            >
              <span className="pager-label">← Older</span>
              <span className="pager-title">{older.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {newer && (
            <Link
              href={`/writing/${newer.slug}`}
              className="pager-card pager-next hover-tint"
              data-cursor="Read newer"
            >
              <span className="pager-label">Newer →</span>
              <span className="pager-title">{newer.title}</span>
            </Link>
          )}
        </nav>
      )}
    </footer>
  )
}
