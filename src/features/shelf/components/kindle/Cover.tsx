import type { CSSProperties } from 'react'

import { designedCover } from '../../kindle/cover'
import type { KindleBook } from '../../kindle/types'

interface CoverProps {
  readonly book: KindleBook
  /** Eager-load covers that are visible on first paint (the lock screen). */
  readonly eager?: boolean
  readonly className?: string
}

/**
 * A book cover as e-ink shows it: the real cover in greyscale (CSS), or a designed cover when
 * there is no usable image. Alt text is empty: the title is always next to it as text.
 */
export function Cover({ book, eager = false, className = '' }: CoverProps) {
  if (book.cover) {
    return (
      <span className={`k-cover ${className}`}>
        <img
          src={book.cover}
          alt=""
          width={360}
          height={540}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
        />
      </span>
    )
  }
  const d = designedCover(book.slug, book.subject, book.series?.name)
  return (
    <span
      className={`k-cover k-cover-designed ${className}`}
      data-layout={d.layout}
      data-ink={d.ink}
      style={{ '--tone': d.tone } as CSSProperties}
    >
      {book.series && <span className="k-dc-series">{book.series.name}</span>}
      <span className="k-dc-title">{book.shortTitle}</span>
      <span className="k-dc-rule" />
      <span className="k-dc-mark" aria-hidden="true">
        ❦
      </span>
      <span className="k-dc-author">{book.author}</span>
    </span>
  )
}
