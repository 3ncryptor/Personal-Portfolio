/**
 * Designed covers for books with no usable cover image: a grey tone per subject (e-ink is
 * greyscale), one of three layouts per book, ink chosen for contrast. Deterministic per slug.
 */
import type { SubjectSlug } from '../schema'

export type CoverLayout = 'center' | 'top' | 'band'

/** Grey levels per subject, dark to light, so a subject reads as a family. */
const TONES: Readonly<Record<SubjectSlug, readonly string[]>> = {
  business: ['#4a4743', '#6b6761', '#aaa59d'],
  mind: ['#3e3f44', '#5b5d63', '#a2a5ab'],
  fiction: ['#433f40', '#615c5d', '#aba5a6'],
  physics: ['#404440', '#5d635d', '#a9aea9'],
  mathematics: ['#45413d', '#67625c', '#b7b1a9']
}
const LAYOUTS: readonly CoverLayout[] = ['center', 'top', 'band']

/** FNV-1a, 32-bit: small and stable across runtimes. */
export function hash(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** Relative luminance (WCAG) of a #rrggbb colour. */
export function luminance(hex: string): number {
  const channel = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].toSorted((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

export const INK = { light: '#f3f2ec', dark: '#1b1b19' } as const

export interface DesignedCover {
  readonly tone: string
  readonly ink: 'light' | 'dark'
  readonly layout: CoverLayout
}

export function designedCover(
  slug: string,
  subject: SubjectSlug,
  seriesName?: string
): DesignedCover {
  const h = hash(seriesName ?? slug)
  const tones = TONES[subject]
  const tone = tones[h % tones.length] ?? '#5b5d63'
  return {
    tone,
    ink: contrast(tone, INK.light) >= contrast(tone, INK.dark) ? 'light' : 'dark',
    layout: LAYOUTS[(h >>> 8) % LAYOUTS.length] ?? 'center'
  }
}

export const ALL_TONES = Object.values(TONES).flat()
