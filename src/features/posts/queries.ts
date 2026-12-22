import GithubSlugger from 'github-slugger'

import { loadPosts } from './load'
import type { Post, PostSummary, Tag } from './schema'

let cache: Post[] | null = null

/** Public posts, newest first. Unlisted posts are reachable by URL only (buildPlan §8.1). */
function all(): Post[] {
  cache ??= loadPosts().toSorted((a, b) => b.date.getTime() - a.date.getTime())
  return cache
}

function summary(post: Post): PostSummary {
  const copy: Partial<Post> = { ...post }
  delete copy.tree
  delete copy.plainText
  delete copy.markdownPublic
  delete copy.glyphs
  return copy as PostSummary
}

const slugOf = (label: string) => new GithubSlugger().slug(label)

export interface PostFilter {
  limit?: number
  type?: string
  topic?: string
  project?: string
  includeArchived?: boolean
}

/** Listed posts for indexes and the home page (D35). */
export async function getPosts(filter: PostFilter = {}): Promise<PostSummary[]> {
  const list = all()
    .filter((p) => p.visibility === 'public')
    .filter((p) => filter.includeArchived || !p.archived)
    .filter((p) => !filter.type || slugOf(p.type) === filter.type)
    .filter((p) => !filter.topic || p.topics.map(slugOf).includes(filter.topic))
    .filter((p) => !filter.project || p.project === filter.project)
    .map(summary)
  return Promise.resolve(filter.limit ? list.slice(0, filter.limit) : list)
}

/** One post by slug, unlisted included; null when missing. */
export async function getPost(slug: string): Promise<Post | null> {
  return Promise.resolve(all().find((p) => p.slug === slug) ?? null)
}

/** Types and topics with counts, from public posts (buildPlan §9.1). */
export async function getTags(): Promise<{ types: Tag[]; topics: Tag[] }> {
  const types = new Map<string, Tag>()
  const topics = new Map<string, Tag>()
  const bump = (map: Map<string, Tag>, name: string) => {
    const slug = slugOf(name)
    const tag = map.get(slug) ?? { slug, name, count: 0 }
    map.set(slug, { ...tag, count: tag.count + 1 })
  }
  for (const p of all().filter((x) => x.visibility === 'public')) {
    bump(types, p.type)
    p.topics.forEach((t) => bump(topics, t))
  }
  const sorted = (m: Map<string, Tag>) => [...m.values()].toSorted((a, b) => b.count - a.count)
  return Promise.resolve({ types: sorted(types), topics: sorted(topics) })
}

/** Previous (older) and next (newer) public post, for the post footer. */
export async function getAdjacentPosts(
  slug: string
): Promise<{ newer: PostSummary | null; older: PostSummary | null }> {
  const list = all().filter((p) => p.visibility === 'public' && !p.archived)
  const i = list.findIndex((p) => p.slug === slug)
  const at = (j: number) => {
    const p = list[j]
    return p ? summary(p) : null
  }
  return Promise.resolve(
    i === -1 ? { newer: null, older: null } : { newer: at(i - 1), older: at(i + 1) }
  )
}
