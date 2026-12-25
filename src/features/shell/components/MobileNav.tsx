'use client'

import { ArrowRight, type LucideIcon, UserRound } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { type CSSProperties, type RefObject, useEffect, useRef, useState } from 'react'

import { itemHref, NAV_ITEMS, type NavItem } from '../nav-items'
import { ModeSwitch } from './ModeSwitch'

/** Above this width the desktop pill nav takes over (matches the 640px breakpoint in menu.css). */
const DESKTOP_QUERY = '(min-width: 641px)'

interface MobileNavProps {
  readonly active: string | null
  readonly isHome: boolean
}

interface BarProps {
  readonly here: NavItem | undefined
  readonly isHome: boolean
  readonly open: boolean
  readonly onToggle: () => void
  readonly onNavigate?: () => void
  readonly buttonRef: RefObject<HTMLButtonElement | null>
}

/** Where you are on the left, the menu button on the right. Drawn twice: on the page and in the menu. */
function Bar({ here, isHome, open, onToggle, onNavigate, buttonRef }: BarProps) {
  const HereIcon: LucideIcon = here?.Icon ?? UserRound
  return (
    <div className="mnav-bar">
      <div className="nav-track">
        <Link
          href={here ? itemHref(here, isHome) : '/'}
          className="nav-item mnav-here"
          aria-label={here ? `${here.label}, current section` : 'Home'}
          onClick={onNavigate}
        >
          <HereIcon size={14} strokeWidth={2} aria-hidden="true" />
          <span>{here?.label ?? 'Home'}</span>
        </Link>
      </div>
      <div className="nav-track">
        <button
          ref={buttonRef}
          type="button"
          className="mnav-btn"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={onToggle}
        >
          <span className="mnav-bars" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>
    </div>
  )
}

/**
 * The phone nav: where you are, and a menu button that opens a full-screen menu (a modal dialog,
 * so the page behind is inert and Escape closes it). The menu closes on a link, Escape, a route
 * change, or the screen growing past the phone breakpoint.
 */
export function MobileNav({ active, isHome }: MobileNavProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [openedOn, setOpenedOn] = useState(pathname)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const closer = useRef<HTMLButtonElement>(null)
  // closing in place (X, Escape) hands focus back to the menu button; following a link does not
  const returnFocus = useRef(true)

  // a new page closes the menu
  if (openedOn !== pathname) {
    setOpenedOn(pathname)
    setOpen(false)
  }

  const wasOpen = useRef(false)

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (!open) {
      // close first: the dialog restores focus itself, so ours has to come after it
      if (d.open) d.close()
      if (wasOpen.current && returnFocus.current) opener.current?.focus({ preventScroll: true })
      wasOpen.current = false
      return
    }
    wasOpen.current = true
    if (!d.open) {
      d.showModal()
      closer.current?.focus()
    }
    // the page behind stays put while the menu is open
    const root = document.documentElement
    root.dataset.menuOpen = ''
    const desktop = window.matchMedia(DESKTOP_QUERY)
    const onWide = () => desktop.matches && setOpen(false)
    desktop.addEventListener('change', onWide)
    return () => {
      delete root.dataset.menuOpen
      desktop.removeEventListener('change', onWide)
    }
  }, [open])

  const here = NAV_ITEMS.find((i) => i.section === active)
  const openMenu = () => {
    returnFocus.current = true
    setOpen(true)
  }
  const close = () => setOpen(false)
  const follow = () => {
    returnFocus.current = false
    setOpen(false)
  }

  return (
    <div className="mnav">
      <Bar here={here} isHome={isHome} open={open} onToggle={openMenu} buttonRef={opener} />

      {/* Escape fires the dialog's own close; keep React's state in step */}
      <dialog id="site-menu" ref={dialog} className="mnav-sheet" aria-label="Menu" onClose={close}>
        <Bar
          here={here}
          isHome={isHome}
          open={open}
          onToggle={close}
          onNavigate={follow}
          buttonRef={closer}
        />
        <nav aria-label="Main" className="mnav-main">
          <ul className="mnav-list">
            {NAV_ITEMS.map((item, index) => {
              const isActive = active === item.section
              const isPage = item.kind === 'page'
              const scrolls = isHome && !isPage
              return (
                <li key={item.section} style={{ '--i': index } as CSSProperties}>
                  {isPage && <span className="mnav-sep" aria-hidden="true" />}
                  <Link
                    href={itemHref(item, isHome)}
                    className="mnav-item"
                    data-active={isActive}
                    aria-current={isActive ? (scrolls ? 'location' : 'page') : undefined}
                    onClick={follow}
                  >
                    <item.Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                    <span>{item.label}</span>
                    {isPage && (
                      <ArrowRight
                        className="mnav-go"
                        size={18}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="mnav-theme">
          <span className="mnav-theme-label">Theme</span>
          <ModeSwitch />
        </div>
      </dialog>
    </div>
  )
}
