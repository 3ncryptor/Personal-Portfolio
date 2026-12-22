'use client'

import { BookOpen, Briefcase, FolderGit2, PenLine, UserRound } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { useIndicator } from '../use-indicator'
import { ModeSwitch } from './ModeSwitch'

const ITEMS = [
  { label: 'Intro', href: '/', section: 'intro', Icon: UserRound },
  { label: 'Projects', href: '/projects', section: 'projects', Icon: FolderGit2 },
  { label: 'Experience', href: '/#experience', section: 'experience', Icon: Briefcase },
  { label: 'Writing', href: '/writing', section: 'writing', Icon: PenLine },
  { label: 'Shelf', href: '/shelf', section: 'shelf', Icon: BookOpen }
] as const

const SCROLLED_AT = 24

/**
 * Top nav (S0). One indicator slides to the active item; the active item gains its icon. The track
 * firms up once the page scrolls. On home the items follow the section in view.
 */
export function PillNav() {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const [spied, setSpied] = useState('intro')
  const [scrolled, setScrolled] = useState(false)
  const track = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLLED_AT)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!isHome) return
    const sections = ITEMS.map((i) => document.getElementById(i.section)).filter(
      (el): el is HTMLElement => el !== null
    )
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setSpied(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    sections.forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [isHome])

  const active =
    ITEMS.find((i) =>
      isHome ? spied === i.section : i.href !== '/' && pathname.startsWith(i.href)
    )?.section ?? null
  const indicator = useIndicator(track, active)

  return (
    <header className="navwrap" data-scrolled={scrolled}>
      <nav className="nav" aria-label="Main">
        <div ref={track} className="nav-track">
          <span
            className="nav-indicator"
            aria-hidden="true"
            data-ready={indicator.ready}
            style={{ width: indicator.width, transform: `translateX(${indicator.x}px)` }}
          />
          {ITEMS.map(({ label, href, section, Icon }) => {
            const isActive = active === section
            return (
              <Link
                key={section}
                data-key={section}
                href={isHome ? `#${section}` : href}
                className="nav-item"
                data-cursor={label}
                data-active={isActive}
                aria-current={isActive ? (isHome ? 'location' : 'page') : undefined}
              >
                <span className="nav-icon" aria-hidden="true">
                  <Icon size={14} strokeWidth={2} />
                </span>
                <span className="nav-label">{label}</span>
              </Link>
            )
          })}
        </div>
        <ModeSwitch />
      </nav>
    </header>
  )
}
