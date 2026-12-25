import { BookOpen, Briefcase, FolderGit2, type LucideIcon, PenLine, UserRound } from 'lucide-react'

export interface NavItem {
  readonly label: string
  readonly href: string
  readonly section: string
  readonly Icon: LucideIcon
  /** A section of the home page (scrolls there on home) or a page that is only a page. */
  readonly kind: 'section' | 'page'
}

/**
 * The top nav's items, shared by the desktop pill and the phone menu. Pages sit after a divider
 * and carry an arrow, so the difference shows before the tap.
 */
export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Intro', href: '/', section: 'intro', Icon: UserRound, kind: 'section' },
  { label: 'Projects', href: '/projects', section: 'projects', Icon: FolderGit2, kind: 'section' },
  {
    label: 'Experience',
    href: '/#experience',
    section: 'experience',
    Icon: Briefcase,
    kind: 'section'
  },
  { label: 'Writing', href: '/writing', section: 'writing', Icon: PenLine, kind: 'section' },
  { label: 'Shelf', href: '/shelf', section: 'shelf', Icon: BookOpen, kind: 'page' }
]

/** Where an item links: on home, sections scroll in place; everywhere else they open their page. */
export function itemHref(item: NavItem, isHome: boolean): string {
  return isHome && item.kind === 'section' ? `#${item.section}` : item.href
}

/** The active item: on home, the section in view; elsewhere, the page the path belongs to. */
export function activeSection(pathname: string, spied: string): string | null {
  const isHome = pathname === '/'
  const found = NAV_ITEMS.find((i) =>
    isHome && i.kind === 'section'
      ? spied === i.section
      : i.href !== '/' && pathname.startsWith(i.href)
  )
  return found?.section ?? null
}
