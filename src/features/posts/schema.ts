import type { Root } from 'mdast'

import type { FrontMatter } from '@/features/content/dialect/frontmatter'
import type { Chapter, GlyphPlaceholder, TocEntry } from '@/features/content/pipeline/types'

/** A post as pages see it (buildPlan §11 `posts`): front matter plus derived, glyph-stripped fields. */
export interface Post extends Omit<FrontMatter, 'slug'> {
  slug: string
  tree: Root
  toc: TocEntry[]
  chapters: Chapter[]
  readingMinutes: number
  wordCount: number
  plainText: string
  markdownPublic: string
  glyphs: GlyphPlaceholder[]
}

/** The light version for lists: no tree, no text. */
export type PostSummary = Omit<Post, 'tree' | 'plainText' | 'markdownPublic' | 'glyphs'>

export interface Tag {
  slug: string
  name: string
  count: number
}
