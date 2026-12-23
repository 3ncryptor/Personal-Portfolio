import type { CSSProperties } from 'react'

import { TerminalLines } from '@/features/content/render/blocks/Terminal'

import type { PostPoster as Poster } from '../poster'

interface PostPosterProps {
  readonly poster: Poster
  readonly title: string
  /** The post's kicker ("Security · CVE-…"), shown small on the poster. */
  readonly kicker?: string | undefined
}

/**
 * A writing card's poster, drawn in HTML from the post's own content (no image to make or
 * keep): its terminal, its pull quote, a number, or its title set large. Sizes are in container
 * units, so one poster works at any card width.
 */
export function PostPoster({ poster, title, kicker }: PostPosterProps) {
  const { accent } = poster
  const vars = {
    '--pp-hue': accent.hue,
    '--pp-deep': accent.deep,
    '--pp-soft': accent.soft,
    '--pp-ink': accent.ink
  } as CSSProperties
  return (
    <div className={`pposter pposter-${poster.style}`} style={vars} aria-hidden="true">
      {kicker && <p className="pposter-kicker">{kicker}</p>}
      {poster.style === 'terminal' && (
        <div className="pposter-term">
          <div className="pposter-term-bar">
            <span />
            <span />
            <span />
          </div>
          <pre className="pposter-term-body">
            <TerminalLines lines={poster.lines} />
          </pre>
        </div>
      )}
      {poster.style === 'terminal' && poster.quote && (
        <p className="pposter-term-quote">{poster.quote}</p>
      )}
      {poster.style === 'quote' && (
        <blockquote className="pposter-quote">{poster.quote}</blockquote>
      )}
      {poster.style === 'metric' && (
        <div className="pposter-metric">
          <span className="pposter-value">{poster.value}</span>
          <span className="pposter-label">{poster.label}</span>
        </div>
      )}
      {poster.style === 'type' && <p className="pposter-title">{title}</p>}
    </div>
  )
}
