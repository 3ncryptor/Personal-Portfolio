import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { expect, test } from 'vitest'

import { buildPosts, type PostFile } from '../../src/features/posts/load'

function filesIn(name: string): PostFile[] {
  const dir = path.join(__dirname, '..', 'fixtures', name)
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => ({ name: f, source: readFileSync(path.join(dir, f), 'utf8') }))
}

test('builds every post with a slug from front matter or the title', () => {
  const posts = buildPosts(filesIn('posts'))
  expect(posts.map((p) => p.slug).sort()).toEqual(['first-post', 'second'])
})

test('a broken post throws with its file name and the problem', () => {
  expect(() => buildPosts(filesIn('broken'))).toThrow(/content\/posts\/bad\.md[\s\S]*alt text/)
})

test('no files means no posts', () => {
  expect(buildPosts([])).toEqual([])
})
