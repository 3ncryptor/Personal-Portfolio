'use client'

import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'

import type { Project } from '../schema'
import { STAGE_LABEL } from '../stage'

/** Hover intent before the peek opens, and the grace period before it closes. */
const OPEN_DELAY_MS = 450
const CLOSE_DELAY_MS = 140

interface ProjectPeekProps {
  readonly project: Project
  /** The card itself (a link); the peek opens over it. */
  readonly children: ReactNode
}

function SitePeek({ image, url }: { readonly image: string; readonly url: string }) {
  return (
    <div className="peek-browser">
      <div className="peek-bar" aria-hidden="true">
        <span className="peek-dots">
          <span />
          <span />
          <span />
        </span>
        <span className="peek-url">{url}</span>
      </div>
      <div className="peek-shot">
        <img src={image} alt="" width={640} height={3600} decoding="async" draggable={false} />
      </div>
    </div>
  )
}

function TerminalPeek({ lines }: { readonly lines: readonly string[] }) {
  return (
    <div className="peek-term">
      <div className="peek-bar" aria-hidden="true">
        <span className="peek-dots">
          <span />
          <span />
          <span />
        </span>
      </div>
      <ol className="peek-lines">
        {lines.map((line, i) => {
          const command = line.startsWith('$ ')
          return (
            <li
              key={`${i}-${line}`}
              style={{ animationDelay: `${300 + i * 650}ms` }}
              data-command={command || undefined}
            >
              {command ? line.slice(2) : line}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** The brand reel: restarts each time the peek opens, pauses when it closes. */
function VideoPeek({
  src,
  poster,
  open
}: {
  readonly src: string
  readonly poster: string
  readonly open: boolean
}) {
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const el = video.current
    if (!el) return
    if (!open) {
      el.pause()
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.currentTime = 0
    // A refused play (e.g. data saver) just leaves the poster showing.
    el.play().catch(() => undefined)
  }, [open])

  return (
    <div className="peek-video">
      <video
        ref={video}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="auto"
        width={1280}
        height={720}
      />
    </div>
  )
}

/**
 * Netflix-style hover peek on a project card: after a short hover the card grows into a peek of
 * the project (its brand reel; else its live site scrolling slowly, or its terminal), with the details below. Mouse
 * only; keyboard and touch use the card link, which the peek only repeats. Nothing heavy is
 * fetched until the first time the peek opens.
 */
export function ProjectPeek({ project, children }: ProjectPeekProps) {
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const { peek, video } = project
  if (!peek && !video) return <>{children}</>

  const schedule = (next: boolean) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(
      () => {
        if (next) setLoaded(true)
        setOpen(next)
      },
      next ? OPEN_DELAY_MS : CLOSE_DELAY_MS
    )
  }

  return (
    <div
      className="peek-wrap"
      data-open={open || undefined}
      onPointerEnter={(e) => e.pointerType === 'mouse' && schedule(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && schedule(false)}
    >
      {children}
      <a
        href={`/projects/${project.slug}`}
        className="peek"
        aria-hidden="true"
        tabIndex={-1}
        inert={!open}
        data-cursor="View project"
      >
        {loaded &&
          (video ? (
            <VideoPeek src={video.src} poster={video.poster} open={open} />
          ) : peek?.kind === 'site' ? (
            <SitePeek image={peek.image} url={peek.url} />
          ) : peek?.kind === 'terminal' ? (
            <TerminalPeek lines={peek.lines} />
          ) : null)}
        <span className="peek-info">
          <span className="peek-head">
            <span className="peek-name">{project.name}</span>
            <span className={`stage stage-${project.stage}`}>{STAGE_LABEL[project.stage]}</span>
          </span>
          <span className="peek-line">{project.tagline}</span>
          <span className="peek-meta">
            <span>{project.stack.slice(0, 4).join(' · ')}</span>
            <span className="peek-go">View project →</span>
          </span>
        </span>
      </a>
    </div>
  )
}
