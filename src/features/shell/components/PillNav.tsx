'use client'

import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Fragment, useEffect, useRef, useState } from 'react'

import { activeSection, itemHref, NAV_ITEMS } from '../nav-items'
import { useIndicator } from '../use-indicator'
import { MobileNav } from './MobileNav'
import { ModeSwitch } from './ModeSwitch'

const SCROLLED_AT = 24

/**
 * Top nav (S0). One indicator slides to the active item; the active item gains its icon. The track
 * firms up once the page scrolls. On home the items follow the section in view. Phones get
 * MobileNav instead: the current section and a menu button.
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
    const sections = NAV_ITEMS.filter((i) => i.kind === 'section')
      .map((i) => document.getElementById(i.section))
      .filter((el): el is HTMLElement => el !== null)
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setSpied(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    sections.forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [isHome])

  const active = activeSection(pathname, spied)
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
          {NAV_ITEMS.map((item) => {
            const { label, section, Icon, kind } = item
            const isActive = active === section
            const isPage = kind === 'page'
            const scrolls = isHome && !isPage
            return (
              <Fragment key={section}>
                {isPage && <span className="nav-sep" aria-hidden="true" />}
                <Link
                  data-key={section}
                  href={itemHref(item, isHome)}
                  className="nav-item"
                  data-page={isPage || undefined}
                  data-cursor={isPage ? `Open the ${label.toLowerCase()}` : label}
                  data-active={isActive}
                  aria-current={isActive ? (scrolls ? 'location' : 'page') : undefined}
                >
                  <span className="nav-icon" aria-hidden="true">
                    <Icon size={14} strokeWidth={2} />
                  </span>
                  <span className="nav-label">{label}</span>
                  {isPage && (
                    <ArrowRight className="nav-go" size={12} strokeWidth={2} aria-hidden="true" />
                  )}
                </Link>
              </Fragment>
            )
          })}
        </div>
        <ModeSwitch />
      </nav>
      <MobileNav active={active} isHome={isHome} />
    </header>
  )
}
