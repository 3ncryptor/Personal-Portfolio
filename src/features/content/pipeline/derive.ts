import type { Root } from 'mdast'

import type { FrontMatter } from '../dialect/frontmatter'
import { parse } from './parse'
import { readFrontMatter } from './transform/frontmatter'
import { publicMarkdown, stripGlyphs } from './transform/glyph'
import { readingStats, toPlainText } from './transform/reading'
import { readStructure } from './transform/structure'
import { validate } from './transform/validate'
import type { Chapter, GlyphPlaceholder, Issue, TocEntry } from './types'

export interface Derived {
  meta: FrontMatter | null
  /** Glyph-stripped tree: the only tree the renderer ever sees. */
  tree: Root
  toc: TocEntry[]
  chapters: Chapter[]
  readingMinutes: number
  wordCount: number
  plainText: string
  markdownPublic: string
  glyphs: GlyphPlaceholder[]
  issues: Issue[]
}

/**
 * The pipeline (buildPlan §9.4): parse → front matter → validate → glyph strip → structure →
 * reading stats. Glyph stripping happens before every public output (tree, text, .md).
 */
export function derive(markdown: string): Derived {
  const tree = parse(markdown)
  const { meta, issues: metaIssues } = readFrontMatter(tree)
  const validation = validate(tree)
  const hidden = stripGlyphs(tree)
  const { chapters, toc } = readStructure(tree)
  const plainText = toPlainText({
    ...tree,
    children: tree.children.filter((n) => n.type !== 'yaml')
  })
  const { wordCount, readingMinutes } = readingStats(tree, plainText)

  return {
    meta,
    tree,
    toc,
    chapters,
    readingMinutes,
    wordCount,
    plainText,
    markdownPublic: publicMarkdown(markdown, hidden),
    glyphs: hidden.map(({ id, length, lines }) => ({ id, length, lines })),
    issues: [...metaIssues, ...validation]
  }
}
