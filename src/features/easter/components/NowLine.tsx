'use client'

import { useEffect, useState } from 'react'

import { lateNightLine } from '../keys'

/**
 * The "now" line from settings, except between 1 and 4 am in the visitor's own time, when it
 * admits it is up too. The hour is read after mount, so the prerendered page is always the day line.
 */
export function NowLine({ text }: { readonly text: string }) {
  const [line, setLine] = useState(text)
  useEffect(() => {
    const late = lateNightLine(new Date())
    if (late) setLine(late)
  }, [])
  return <>{line}</>
}
