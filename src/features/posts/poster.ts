import type { Root } from 'mdast'
import { toString } from 'mdast-util-to-string'

import type { FrontMatter } from '@/features/content/dialect/frontmatter'

/**
 * A post's card poster, built from the post itself so every card looks made for its post:
 * its first terminal block, its first pull quote, or a number it names. Colours come from the
 * post's `accent`.
 */
export interface PosterAccent {
  /** The colour of the post: glows, highlights, the quote mark. */
  readonly hue: string
  /** Dark ground for terminal posters. */
  readonly deep: string
  /** Light ground for quote and type posters. */
  readonly soft: string
  /** Text on the light ground. */
  readonly ink: string
}

export const POSTER_ACCENTS = {
  coral: { hue: '#e0694f', deep: '#1c100d', soft: '#f6e3dc', ink: '#5a2417' },
  moss: { hue: '#6f9a5e', deep: '#0f140d', soft: '#e4ecdf', ink: '#2a3b22' },
  saffron: { hue: '#d99a2b', deep: '#17120a', soft: '#f6ead2', ink: '#5a3f0c' },
  slate: { hue: '#6d86b0', deep: '#0d1118', soft: '#e3e8f1', ink: '#26334a' },
  plum: { hue: '#a0628f', deep: '#150d13', soft: '#f0e2ec', ink: '#4b2442' }
} as const satisfies Record<string, PosterAccent>

export type PostPoster =
  | {
      readonly style: 'terminal'
      readonly accent: PosterAccent
      readonly lines: readonly string[]
      /** The post's first pull quote, set under the terminal when there is one. */
      readonly quote?: string | undefined
    }
  | { readonly style: 'quote'; readonly accent: PosterAccent; readonly quote: string }
  | {
      readonly style: 'metric'
      readonly accent: PosterAccent
      readonly value: string
      readonly label: string
    }
  | { readonly style: 'type'; readonly accent: PosterAccent }

/** How many terminal lines fit a poster. */
const TERMINAL_LINES = 6

function accentOf(name: string | undefined): PosterAccent {
  return name && name in POSTER_ACCENTS
    ? POSTER_ACCENTS[name as keyof typeof POSTER_ACCENTS]
    : POSTER_ACCENTS.slate
}

function firstTerminal(tree: Root): string[] | null {
  const node = tree.children.find((n) => n.type === 'code' && n.lang === 'terminal')
  if (!node || node.type !== 'code') return null
  return node.value
    .split('\n')
    .filter((l) => !l.startsWith('> caption:'))
    .slice(0, TERMINAL_LINES)
}

function firstQuote(tree: Root): string | null {
  const node = tree.children.find((n) => n.type === 'containerDirective' && n.name === 'pullquote')
  return node ? toString(node).replace(/\s+/g, ' ').trim() : null
}

/** Falls back to the typographic poster whenever the chosen source is missing. */
export function buildPoster(meta: FrontMatter, tree: Root): PostPoster {
  const accent = accentOf(meta.accent)
  const style = meta.poster?.style
  if (style === 'terminal') {
    const lines = firstTerminal(tree)
    if (lines) return { style, accent, lines, quote: firstQuote(tree) ?? undefined }
  }
  if (style === 'quote') {
    const quote = firstQuote(tree)
    if (quote) return { style, accent, quote }
  }
  if (style === 'metric' && meta.poster?.value && meta.poster.label) {
    return { style, accent, value: meta.poster.value, label: meta.poster.label }
  }
  return { style: 'type', accent }
}
