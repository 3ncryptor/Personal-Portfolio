import type { Metadata } from 'next'
import Link from 'next/link'

import { PillNav } from '@/features/shell/components/PillNav'
import { getNotFoundPicture } from '@/features/shell/scenes'

export const metadata: Metadata = { title: 'Not found' }

/** S7: a kind dead end. Its own painting, dimmed at night; no dock. */
export default function NotFound() {
  const p = getNotFoundPicture()
  return (
    <div className="nf">
      <picture className="nf-art">
        <source media="(max-width: 640px)" srcSet={p.phoneSrcSet} sizes="100vw" />
        <img
          src={p.src}
          srcSet={p.desktopSrcSet}
          sizes="100vw"
          width={p.width}
          height={p.height}
          alt={p.alt}
        />
      </picture>
      <PillNav />
      <main id="main" className="col nf-text">
        <p className="nf-code">404</p>
        <h1>Nobody&apos;s here.</h1>
        <p className="nf-lead">
          This page wandered off the trail. The chai&apos;s still warm, though.
        </p>
        <p className="nf-links">
          <Link href="/" className="pressable">
            ← Back to the start
          </Link>
          <Link href="/writing" className="pressable">
            Read something
          </Link>
        </p>
      </main>
    </div>
  )
}
