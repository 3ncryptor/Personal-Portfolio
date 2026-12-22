import { readFileSync } from 'node:fs'
import path from 'node:path'

import type { Root } from 'mdast'

import { derive } from '@/features/content/pipeline/derive'
import { MISSING_FRONT_MATTER } from '@/features/content/pipeline/transform/frontmatter'
import type { TocEntry } from '@/features/content/pipeline/types'

/** A project's write-up: the same Markdown dialect as posts, without front matter. */
export interface ProjectBody {
  readonly tree: Root
  readonly toc: readonly TocEntry[]
  readonly readingMinutes: number
}

/**
 * Derives a write-up. Any real problem (unsafe link, bad directive, missing alt text) throws
 * with the file name so a broken write-up fails the build; only "no front matter" is allowed.
 */
export function buildProjectBody(slug: string, source: string): ProjectBody {
  const d = derive(source)
  const errors = d.issues.filter((i) => i.level === 'error' && i.message !== MISSING_FRONT_MATTER)
  if (errors.length > 0) {
    const detail = errors
      .map((e) => `  - ${e.message}${e.line ? ` (line ${e.line})` : ''}`)
      .join('\n')
    throw new Error(`content/projects/${slug}.md has problems:\n${detail}`)
  }
  return { tree: d.tree, toc: d.toc, readingMinutes: d.readingMinutes }
}

/** Reads content/projects/<slug>.md; null when the project has no write-up yet. */
export function loadProjectBody(slug: string): ProjectBody | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null
  let source: string
  try {
    source = readFileSync(path.join(process.cwd(), 'content', 'projects', `${slug}.md`), 'utf8')
  } catch {
    return null
  }
  return buildProjectBody(slug, source)
}
