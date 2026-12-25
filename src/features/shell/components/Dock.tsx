'use client'

import { ArrowUp, CalendarDays, Mail } from 'lucide-react'

import { copyEmail } from '../copy-email'
import type { FollowProfile } from '../follow'
import { FollowCard, NetworkIcon } from './FollowCard'

interface DockProps {
  readonly email: string
  readonly github: string
  readonly follow: readonly FollowProfile[]
  readonly bookingUrl?: string
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="dock-brand">
      <path
        fill="currentColor"
        d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3"
      />
    </svg>
  )
}

/**
 * The dock (S0): frosted glass, round icon buttons with a small springy lift on hover, and a rise
 * on load. It holds what the top nav does not: follow cards, the code, a call, email, back to top.
 * Names come from aria-labels and the labelled cursor.
 */
export function Dock({ email, github, follow, bookingUrl }: DockProps) {
  const external = bookingUrl ? { target: '_blank', rel: 'noopener noreferrer' } : {}
  return (
    <nav className="dock" aria-label="Elsewhere">
      {follow.map((profile) => (
        <FollowCard key={profile.network} profile={profile} triggerClassName="dock-btn">
          <NetworkIcon network={profile.network} className="dock-brand" />
        </FollowCard>
      ))}
      <a
        href={github}
        target="_blank"
        rel="noopener noreferrer me"
        className="dock-btn"
        aria-label="Code on GitHub"
        data-cursor="GitHub ↗"
      >
        <GitHubIcon />
      </a>
      <span className="dock-sep" aria-hidden="true" />
      <a
        href={bookingUrl ?? `mailto:${email}?subject=Let%27s%20talk`}
        className="dock-btn"
        aria-label="Book a call"
        data-cursor="Book a call"
        {...external}
      >
        <CalendarDays size={18} strokeWidth={1.8} aria-hidden="true" />
      </a>
      <button
        type="button"
        className="dock-btn"
        aria-label="Copy email"
        data-cursor="Copy email"
        onClick={() => void copyEmail(email)}
      >
        <Mail size={18} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <span className="dock-sep" aria-hidden="true" />
      <a href="#top" className="dock-btn dock-top" data-cursor="Back to top">
        <ArrowUp size={16} strokeWidth={2} aria-hidden="true" />
        <span>Top</span>
      </a>
    </nav>
  )
}
