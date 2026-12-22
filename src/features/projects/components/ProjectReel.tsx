'use client'

import { useEffect, useRef, useState } from 'react'

interface ProjectReelProps {
  readonly name: string
  readonly src: string
  readonly poster: string
}

/**
 * The project's brand reel at the top of its page: plays muted and looped, with a pause button
 * (moving content longer than five seconds needs one). With reduced motion it waits for a click.
 */
export function ProjectReel({ name, src, poster }: ProjectReelProps) {
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const el = video.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.play().catch(() => setPlaying(false))
  }, [])

  const toggle = () => {
    const el = video.current
    if (!el) return
    if (el.paused) el.play().catch(() => setPlaying(false))
    else el.pause()
  }

  return (
    <figure className="proj-reel">
      <video
        ref={video}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="metadata"
        width={1280}
        height={720}
        aria-label={`Short video about ${name}. Everything in it is also written on this page.`}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        className="proj-reel-toggle"
        onClick={toggle}
        data-paused={!playing || undefined}
      >
        {playing ? 'Pause' : 'Play'}
      </button>
    </figure>
  )
}
