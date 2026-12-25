'use client'

import { type RefObject, useLayoutEffect, useState } from 'react'

export interface IndicatorStyle {
  width: number
  x: number
  ready: boolean
}

/**
 * Measures the active item inside a track so one indicator can slide to it (top nav, mode switch).
 * Re-measures on resize and when fonts finish loading.
 */
export function useIndicator(
  track: RefObject<HTMLElement | null>,
  activeKey: string | null
): IndicatorStyle {
  const [style, setStyle] = useState<IndicatorStyle>({ width: 0, x: 0, ready: false })

  useLayoutEffect(() => {
    const el = track.current
    if (!el) return
    const measure = () => {
      const active = activeKey ? el.querySelector<HTMLElement>(`[data-key="${activeKey}"]`) : null
      if (!active) return setStyle((s) => ({ ...s, ready: false }))
      setStyle({ width: active.offsetWidth, x: active.offsetLeft, ready: true })
    }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(el)
    void document.fonts?.ready.then(measure)
    return () => resize.disconnect()
  }, [track, activeKey])

  return style
}
