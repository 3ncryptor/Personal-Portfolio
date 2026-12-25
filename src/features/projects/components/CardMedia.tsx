'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

interface CardMediaProps {
  readonly cover: string
  readonly clip?: string | undefined
}

/** How much of a card must be on screen before its clip plays on touch screens. */
const IN_VIEW = 0.6

/**
 * A selected-work cover: the 4K still, and its short clip on top. The clip is not fetched until
 * it is needed. With a mouse it plays while the pointer is over the card (and restarts each time);
 * on touch screens it plays while the card is mostly in view. Reduced motion or data saver keep
 * the still.
 */
export function CardMedia({ cover, clip }: CardMediaProps) {
  const box = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [src, setSrc] = useState<string | undefined>(undefined)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const el = box.current
    const card = el?.closest('.proj')
    if (!el || !card || !clip) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData
    if (calm || saver) return

    const play = (restart: boolean) => {
      setSrc(clip)
      const v = video.current
      if (!v) return
      if (restart) v.currentTime = 0
      v.play().catch(() => setPlaying(false))
    }
    const stop = () => {
      video.current?.pause()
      setPlaying(false)
    }

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const enter = () => play(true)
      card.addEventListener('pointerenter', enter)
      card.addEventListener('pointerleave', stop)
      return () => {
        card.removeEventListener('pointerenter', enter)
        card.removeEventListener('pointerleave', stop)
      }
    }
    const observer = new IntersectionObserver(
      ([entry]) => (entry?.isIntersecting ? play(false) : stop()),
      { threshold: IN_VIEW }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [clip])

  // the first play() can run before React sets src; start once the element has it
  useEffect(() => {
    const v = video.current
    if (src && v && v.paused) v.play().catch(() => setPlaying(false))
  }, [src])

  return (
    <div ref={box} className="card-media" data-playing={playing || undefined}>
      <Image
        src={cover}
        // the card's link text names the project; the picture adds nothing for a screen reader
        alt=""
        width={2400}
        height={1500}
        sizes="(min-width: 720px) 680px, 100vw"
        className="card-media-still"
      />
      {clip && (
        <video
          ref={video}
          src={src}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          className="card-media-clip"
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      )}
    </div>
  )
}
