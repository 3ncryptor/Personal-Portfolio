/**
 * The Kindle's state machine: power, screens, sheets, settings, library preferences, reading
 * positions and the e-ink refresh policy. Pure reducer; the component only renders it.
 */
import type { LibraryFilter, LibrarySort, LibraryView } from './library'
import type { ProgressMode } from './reader'

export type Screen =
  | { readonly kind: 'home' }
  | { readonly kind: 'library' }
  | { readonly kind: 'collections' }
  | { readonly kind: 'collection'; readonly id: string; readonly page: number }
  | { readonly kind: 'search'; readonly query: string; readonly page: number }
  | { readonly kind: 'reader'; readonly slug: string }
  | { readonly kind: 'settings' }

export type Sheet =
  | { readonly kind: 'quick' }
  | { readonly kind: 'menu' }
  | { readonly kind: 'book-menu'; readonly slug: string }
  | { readonly kind: 'about'; readonly slug: string }
  | { readonly kind: 'library-options' }
  | { readonly kind: 'toolbar' }
  | { readonly kind: 'aa' }
  | { readonly kind: 'goto' }

export interface Settings {
  readonly dark: boolean
  readonly airplane: boolean
  /** 0–24, as on the device. */
  readonly brightness: number
  readonly warmth: number
  /** Flash on every page turn instead of every sixth. */
  readonly pageRefresh: boolean
  readonly coversOnLock: boolean
  readonly progressMode: ProgressMode
  readonly font: 'serif' | 'sans'
  /** 1–7. */
  readonly size: number
  readonly margins: 'narrow' | 'normal' | 'wide'
  readonly spacing: 'small' | 'normal' | 'large'
  readonly justify: boolean
}

export interface LibraryPrefs {
  readonly filter: LibraryFilter
  readonly sort: LibrarySort
  readonly view: LibraryView
  readonly page: number
}

export interface KindleState {
  readonly power: 'asleep' | 'awake'
  readonly stack: readonly Screen[]
  readonly sheet: Sheet | null
  readonly settings: Settings
  readonly library: LibraryPrefs
  /** Last page read in each book: the Kindle reopens where you left off. */
  readonly positions: Readonly<Record<string, number>>
  readonly bookmarks: readonly string[]
  /** Page turns since the last full refresh. */
  readonly turns: number
  /** Increments on every full refresh; the screen flashes when it changes. */
  readonly flash: number
  readonly sync: 'idle' | 'syncing' | 'synced'
}

/** A full refresh every sixth page turn, like the device's default. */
export const TURNS_PER_REFRESH = 6
export const MAX_LIGHT = 24

export const DEFAULT_SETTINGS: Settings = {
  dark: false,
  airplane: false,
  brightness: 14,
  warmth: 0,
  pageRefresh: false,
  coversOnLock: true,
  progressMode: 'page',
  font: 'serif',
  size: 3,
  margins: 'normal',
  spacing: 'normal',
  justify: true
}

export const initialState = (settings: Partial<Settings> = {}): KindleState => ({
  power: 'asleep',
  stack: [{ kind: 'home' }],
  sheet: null,
  settings: { ...DEFAULT_SETTINGS, ...settings },
  library: { filter: 'all', sort: 'recent', view: 'grid', page: 0 },
  positions: {},
  bookmarks: [],
  turns: 0,
  flash: 0,
  sync: 'idle'
})

export type Action =
  | { readonly type: 'power' }
  | { readonly type: 'sleep' }
  | { readonly type: 'go'; readonly screen: Screen }
  | { readonly type: 'replace'; readonly screen: Screen }
  | { readonly type: 'back' }
  | { readonly type: 'tab'; readonly screen: Screen }
  | { readonly type: 'sheet'; readonly sheet: Sheet | null }
  | { readonly type: 'settings'; readonly patch: Partial<Settings> }
  | { readonly type: 'library'; readonly patch: Partial<LibraryPrefs> }
  | { readonly type: 'library-page'; readonly page: number }
  | { readonly type: 'read-page'; readonly slug: string; readonly page: number }
  /** Moves the reading position without a page turn (re-pagination after a font change). */
  | { readonly type: 'position'; readonly slug: string; readonly page: number }
  | { readonly type: 'bookmark'; readonly slug: string; readonly page: number }
  | { readonly type: 'sync'; readonly to: KindleState['sync'] }

export const current = (s: KindleState): Screen => s.stack.at(-1) ?? { kind: 'home' }
export const bookmarkKey = (slug: string, page: number): string => `${slug}:${page}`

/** A page turn: partial refresh, except every sixth (or every one with Page Refresh on). */
function turned(s: KindleState): KindleState {
  const turns = s.turns + 1
  const full = s.settings.pageRefresh || turns >= TURNS_PER_REFRESH
  return { ...s, turns: full ? 0 : turns, flash: full ? s.flash + 1 : s.flash }
}

/** Changing screens is always a full refresh. */
const refreshed = (s: KindleState): KindleState => ({ ...s, turns: 0, flash: s.flash + 1 })

export function kindleReducer(s: KindleState, a: Action): KindleState {
  switch (a.type) {
    case 'power':
      return refreshed({ ...s, power: s.power === 'asleep' ? 'awake' : 'asleep', sheet: null })
    case 'sleep':
      return s.power === 'asleep' ? s : refreshed({ ...s, power: 'asleep', sheet: null })
    case 'go':
      return refreshed({ ...s, stack: [...s.stack, a.screen], sheet: null })
    case 'replace':
      return { ...s, stack: [...s.stack.slice(0, -1), a.screen] }
    case 'back':
      return s.stack.length > 1 ? refreshed({ ...s, stack: s.stack.slice(0, -1), sheet: null }) : s
    case 'tab':
      return refreshed({ ...s, stack: [a.screen], sheet: null })
    case 'sheet':
      return { ...s, sheet: a.sheet }
    case 'settings':
      return { ...s, settings: { ...s.settings, ...a.patch } }
    case 'library': {
      // Changing what is shown starts again from the first page.
      const resetsPage = 'filter' in a.patch || 'sort' in a.patch || 'view' in a.patch
      return refreshed({
        ...s,
        library: { ...s.library, ...a.patch, ...(resetsPage ? { page: 0 } : {}) }
      })
    }
    case 'library-page':
      return a.page === s.library.page
        ? s
        : turned({ ...s, library: { ...s.library, page: a.page } })
    case 'read-page': {
      if ((s.positions[a.slug] ?? 0) === a.page) return s
      return turned({ ...s, positions: { ...s.positions, [a.slug]: a.page } })
    }
    case 'position':
      return (s.positions[a.slug] ?? 0) === a.page
        ? s
        : { ...s, positions: { ...s.positions, [a.slug]: a.page } }
    case 'bookmark': {
      const key = bookmarkKey(a.slug, a.page)
      const bookmarks = s.bookmarks.includes(key)
        ? s.bookmarks.filter((b) => b !== key)
        : [...s.bookmarks, key]
      return { ...s, bookmarks }
    }
    case 'sync':
      return { ...s, sync: a.to }
  }
}
