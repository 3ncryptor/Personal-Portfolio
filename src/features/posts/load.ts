import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import GithubSlugger from 'github-slugger'

import { derive } from '@/features/content/pipeline/derive'

import { buildPoster } from './poster'
import type { Post } from './schema'

export interface PostFile {
  name: string
  source: string
}

/**
 * Derives posts from their files. Any error (bad front matter, missing alt text, unsafe link)
 * throws with the file name, so a broken post fails the build instead of shipping.
 */
export function buildPosts(files: readonly PostFile[]): Post[] {
  return files.map(({ name, source }) => {
    const d = derive(source)
    const errors = d.issues.filter((i) => i.level === 'error')
    if (!d.meta || errors.length > 0) {
      const detail = errors
        .map((e) => `  - ${e.message}${e.line ? ` (line ${e.line})` : ''}`)
        .join('\n')
      throw new Error(`content/posts/${name} has problems:\n${detail}`)
    }
    const { slug, ...meta } = d.meta
    return {
      ...meta,
      slug: slug ?? new GithubSlugger().slug(meta.title),
      tree: d.tree,
      toc: d.toc,
      chapters: d.chapters,
      readingMinutes: d.readingMinutes,
      wordCount: d.wordCount,
      plainText: d.plainText,
      markdownPublic: d.markdownPublic,
      glyphs: d.glyphs,
      poster: buildPoster(d.meta, d.tree)
    }
  })
}

/**
 * Reads content/posts/*.md. The paths are written out in full so the bundler traces only that
 * folder; a variable path would make it ship the whole project with the server.
 */
export function loadPosts(): Post[] {
  let names: string[]
  try {
    names = readdirSync(path.join(process.cwd(), 'content', 'posts')).filter((f) =>
      f.endsWith('.md')
    )
  } catch {
    return []
  }
  return buildPosts(
    names.map((name) => ({
      name,
      source: readFileSync(path.join(process.cwd(), 'content', 'posts', name), 'utf8')
    }))
  )
}
