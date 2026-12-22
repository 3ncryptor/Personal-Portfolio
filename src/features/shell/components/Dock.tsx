'use client'

import { ArrowUp, CalendarDays, FolderGit2, Mail, PenLine } from 'lucide-react'
import Link from 'next/link'

import { copyEmail } from '../copy-email'

interface DockProps {
  readonly email: string
  readonly bookingUrl?: string
}

/**
 * The dock (S0): frosted glass, round icon buttons with a small springy lift on hover, and a rise on
 * load. Names come from aria-labels and the labelled cursor.
 */
export function Dock({ email, bookingUrl }: DockProps) {
  const external = bookingUrl ? { target: '_blank', rel: 'noopener noreferrer' } : {}
  return (
    <nav className="dock" aria-label="Quick links">
      <Link href="/projects" className="dock-btn" aria-label="Projects" data-cursor="Projects">
        <FolderGit2 size={18} strokeWidth={1.8} aria-hidden="true" />
      </Link>
      <Link href="/writing" className="dock-btn" aria-label="Writing" data-cursor="Writing">
        <PenLine size={18} strokeWidth={1.8} aria-hidden="true" />
      </Link>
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
