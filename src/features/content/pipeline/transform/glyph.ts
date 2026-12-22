import type { Root } from 'mdast'
import type { TextDirective } from 'mdast-util-directive'
import { toString } from 'mdast-util-to-string'
import { visit } from 'unist-util-visit'

import type { GlyphPlaceholder } from '../types'

export interface HiddenGlyph extends GlyphPlaceholder {
  /** Source offsets of the whole directive, so markdownPublic can replace it. */
  start: number
  end: number
}

function attr(node: TextDirective, key: string): string | undefined {
  const value = node.attributes?.[key]
  return value === null ? undefined : value
}

/**
 * Glyph stripping (buildPlan §9.7). Every hidden glyph loses its text in the tree: the node keeps
 * only a placeholder (id, length, chat lines). Mutates the tree; call it before anything public.
 */
export function stripGlyphs(tree: Root): HiddenGlyph[] {
  const hidden: HiddenGlyph[] = []
  visit(tree, 'textDirective', (node) => {
    if (node.name !== 'glyph' || attr(node, 'state') === 'revealed') return
    const text = toString(node)
    const lengthAttr = attr(node, 'length')
    const parsedLength =
      lengthAttr && lengthAttr !== 'match' ? Number.parseInt(lengthAttr, 10) : NaN
    const placeholder: HiddenGlyph = {
      id: `g${hidden.length + 1}`,
      length: Number.isFinite(parsedLength) && parsedLength > 0 ? parsedLength : text.length,
      lines: (attr(node, 'lines') ?? '')
        .split('|')
        .map((l) => l.trim())
        .filter(Boolean),
      start: node.position?.start.offset ?? 0,
      end: node.position?.end.offset ?? 0
    }
    hidden.push(placeholder)
    node.children = []
    node.attributes = { state: 'hidden', id: placeholder.id }
    node.data = {
      ...node.data,
      glyph: { id: placeholder.id, length: placeholder.length, lines: placeholder.lines }
    } as typeof node.data
  })
  return hidden
}

/** The source with every hidden glyph replaced by blocks of its length: safe to serve as .md. */
export function publicMarkdown(source: string, hidden: HiddenGlyph[]): string {
  let out = source
  for (const g of [...hidden].sort((a, b) => b.start - a.start)) {
    out = `${out.slice(0, g.start)}${'░'.repeat(g.length)}${out.slice(g.end)}`
  }
  return out
}
