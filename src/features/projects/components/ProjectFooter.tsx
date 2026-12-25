import Link from 'next/link'

import type { Project } from '../schema'

interface ProjectFooterProps {
  readonly previous: Project | null
  readonly next: Project | null
  readonly email: string
  readonly bookingUrl?: string | undefined
}

/** S3 footer: previous and next project, and a way to talk. */
export function ProjectFooter({ previous, next, email, bookingUrl }: ProjectFooterProps) {
  const external = bookingUrl ? { target: '_blank', rel: 'noopener noreferrer' } : {}
  return (
    <footer className="post-foot proj-foot">
      <p className="proj-talk">
        Building something like this?{' '}
        <a
          href={bookingUrl ?? `mailto:${email}?subject=Let%27s%20talk`}
          data-cursor="Book a call"
          {...external}
        >
          Book a call
        </a>
        .
      </p>
      {(previous ?? next) && (
        <nav className="post-pager" aria-label="More projects">
          {previous ? (
            <Link
              href={`/projects/${previous.slug}`}
              className="pager-card hover-tint"
              data-cursor="Previous"
            >
              <span className="pager-label">← Previous</span>
              <span className="pager-title">{previous.name}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={`/projects/${next.slug}`}
              className="pager-card pager-next hover-tint"
              data-cursor="Next"
            >
              <span className="pager-label">Next →</span>
              <span className="pager-title">{next.name}</span>
            </Link>
          )}
        </nav>
      )}
    </footer>
  )
}
