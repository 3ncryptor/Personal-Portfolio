import type { Root } from 'mdast'
import { toString } from 'mdast-util-to-string'
import { visit } from 'unist-util-visit'

const WORDS_PER_MINUTE = 230
const SECONDS_PER_CODE_LINE = 2
const SECONDS_PER_DIAGRAM = 20

/** Plain text for search, descriptions and the assistant (buildPlan §9.4). Run after glyph stripping. */
export function toPlainText(tree: Root): string {
  return toString(tree, { includeImageAlt: false }).replace(/\s+/g, ' ').trim()
}

/** Words ÷ 230 wpm, plus time to read code and look at diagrams. At least one minute. */
export function readingStats(
  tree: Root,
  plainText: string
): { wordCount: number; readingMinutes: number } {
  const wordCount = plainText ? plainText.split(' ').length : 0
  let extraSeconds = 0
  visit(tree, 'code', (node) => {
    extraSeconds += node.lang?.startsWith('diagram')
      ? SECONDS_PER_DIAGRAM
      : node.value.split('\n').length * SECONDS_PER_CODE_LINE
  })
  const minutes = wordCount / WORDS_PER_MINUTE + extraSeconds / 60
  return { wordCount, readingMinutes: Math.max(1, Math.round(minutes)) }
}
