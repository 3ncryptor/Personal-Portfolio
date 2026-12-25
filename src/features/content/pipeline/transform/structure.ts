import GithubSlugger from 'github-slugger'
import type { Heading, Root } from 'mdast'
import { toString } from 'mdast-util-to-string'

import type { Chapter, TocEntry } from '../types'

/**
 * Chapters and the table of contents (buildPlan §9.5). `::chapter[Name]` starts a chapter; the next
 * `##` is its title. Headings get stable ids, shared by the TOC and the rendered page.
 */
export function readStructure(tree: Root): { chapters: Chapter[]; toc: TocEntry[] } {
  const slugger = new GithubSlugger()
  const chapters: Chapter[] = []
  const toc: TocEntry[] = []
  let pendingChapter: string | null = null

  for (const node of tree.children) {
    if (node.type === 'leafDirective' && node.name === 'chapter') {
      pendingChapter = toString(node) || `Chapter ${chapters.length + 1}`
      continue
    }
    if (node.type !== 'heading' || (node.depth !== 2 && node.depth !== 3)) continue
    const heading = node as Heading & { depth: 2 | 3 }
    const text = toString(heading)
    const id = slugger.slug(text)
    heading.data = { ...heading.data, hProperties: { id } }
    toc.push({ depth: heading.depth, text, id })
    if (pendingChapter !== null && heading.depth === 2) {
      const number = chapters.length + 1
      chapters.push({
        number,
        label: String(number).padStart(2, '0'),
        name: pendingChapter,
        title: text,
        id
      })
      pendingChapter = null
    }
  }
  return { chapters, toc }
}
