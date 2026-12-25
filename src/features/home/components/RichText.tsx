import Link from 'next/link'

import { Glyph } from '@/features/glyph/Glyph'
import type { Segment } from '@/features/settings/schema'

/** Renders bio segments: plain text, a highlighted phrase in one of three tones, or a glyph. */
export function RichText({ segments }: { readonly segments: readonly Segment[] }) {
  return (
    <>
      {segments.map((s, i) => {
        if (typeof s === 'string') return <span key={i}>{s}</span>
        if ('glyph' in s) return <Glyph key={i} {...s.glyph} />
        const chip = (
          <span
            className={`hl hl-${s.tone}`}
            data-cursor={s.cursor}
            data-cursor-sticker={s.sticker}
          >
            {s.text}
          </span>
        )
        return s.href ? (
          <Link key={i} href={s.href} className="hl-link">
            {chip}
          </Link>
        ) : (
          <span key={i}>{chip}</span>
        )
      })}
    </>
  )
}
