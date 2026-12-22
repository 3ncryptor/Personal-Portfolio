import { readFileSync } from 'node:fs'
import path from 'node:path'

import { expect, test } from 'vitest'

import { derive } from '../../src/features/content/pipeline/derive'

test('the Alpine post derives cleanly: no issues, ten chapters, a sensible reading time', () => {
  const file = path.join(__dirname, '..', '..', 'content', 'posts', 'alpine-ssh-root-bypass.md')
  const d = derive(readFileSync(file, 'utf8'))
  expect(d.issues).toEqual([])
  expect(d.meta?.title).toBe("A password that's too long should fail")
  expect(d.chapters.map((c) => c.name)).toEqual([
    'The Tuesday',
    'The impossible login',
    'Is this you?',
    'Rewind: the way in',
    'The mechanism',
    'How it got here',
    'The blast radius',
    'Check and defend',
    'The lesson'
  ])
  expect(d.readingMinutes).toBeGreaterThanOrEqual(12)
  expect(d.readingMinutes).toBeLessThanOrEqual(20)
})
