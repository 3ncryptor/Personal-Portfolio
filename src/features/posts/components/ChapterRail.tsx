'use client'

import { useEffect, useMemo, useState } from 'react'

import type { TocEntry } from '@/features/content/pipeline/types'

import { ProximityRail } from './ProximityRail'

/**
 * S5 section navigation: the proximity rail on wide screens (chapters and sub-sections), and a
 * 3 px reading bar on narrow ones.
 */
export function ChapterRail({ toc }: { readonly toc: readonly TocEntry[] }) {
  const [progress, setProgress] = useState(0)
  const sections = useMemo(
    () => toc.map((t) => ({ id: t.id, label: t.text, depth: t.depth })),
    [toc]
  )

  useEffect(() => {
    const onScroll = () => {
      const article = document.querySelector('.post-body')
      if (!article) return
      const r = article.getBoundingClientRect()
      const total = r.height - window.innerHeight
      setProgress(total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (sections.length === 0) return null
  return (
    <>
      <div className="read-bar" aria-hidden="true" style={{ transform: `scaleX(${progress})` }} />
      <ProximityRail sections={sections} />
    </>
  )
}
