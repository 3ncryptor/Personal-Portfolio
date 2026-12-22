import { describe, expect, test } from 'vitest'

import { getExperience } from '../src/features/experience/queries'
import { getAdjacentProjects, getProject, getProjects } from '../src/features/projects/queries'
import { projectSchema } from '../src/features/projects/schema'
import { getSettings } from '../src/features/settings/queries'
import { getShelf, getShelfBySubject } from '../src/features/shelf/queries'

describe('content files match their schemas (a bad file fails here and in the build)', () => {
  test('settings, projects, experience and the shelf all parse', async () => {
    await expect(getSettings()).resolves.toBeDefined()
    await expect(getProjects()).resolves.not.toHaveLength(0)
    await expect(getExperience()).resolves.not.toHaveLength(0)
    await expect(getShelf()).resolves.not.toHaveLength(0)
  })

  test('slugs are unique', async () => {
    const projects = await getProjects()
    const books = await getShelf()
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length)
    expect(new Set(books.map((b) => b.slug)).size).toBe(books.length)
  })

  test('a project with a bad slug or an over-long tagline is rejected', () => {
    const base = {
      slug: 'ok',
      name: 'X',
      tagline: 'Fine.',
      summary: 'Fine.',
      kind: 'CLI',
      role: 'Built it.',
      stage: 'live',
      year: 2026,
      stack: ['TS'],
      openSource: true,
      links: {},
      featured: false,
      order: 1
    }
    expect(projectSchema.safeParse(base).success).toBe(true)
    expect(projectSchema.safeParse({ ...base, slug: 'Bad Slug' }).success).toBe(false)
    expect(projectSchema.safeParse({ ...base, tagline: 'x'.repeat(161) }).success).toBe(false)
  })
})

describe('queries', () => {
  test('featured projects come back in display order', async () => {
    const featured = await getProjects({ featured: true })
    expect(featured.map((p) => p.slug)).toEqual([
      'rishi-pariksha',
      'devstack',
      'kestrel',
      'rishihood-website'
    ])
  })

  test('a project by slug, and null for an unknown one', async () => {
    await expect(getProject('kestrel')).resolves.toMatchObject({ name: 'Kestrel' })
    await expect(getProject('nope')).resolves.toBeNull()
  })

  test('adjacent projects wrap to null at the ends', async () => {
    const first = await getAdjacentProjects('rishi-pariksha')
    expect(first.previous).toBeNull()
    expect(first.next?.slug).toBe('devstack')
  })

  test('the shelf filters by status and groups by subject without empty groups', async () => {
    const reading = await getShelf({ status: 'reading' })
    expect(reading.map((b) => b.title)).toEqual(['Business Sutra'])
    const groups = await getShelfBySubject()
    expect(groups.every((g) => g.books.length > 0)).toBe(true)
    expect(groups.map((g) => g.slug)).toContain('mathematics')
  })
})

test('copy follows the punctuation rules (no em dashes, straight quotes)', async () => {
  const text = JSON.stringify([await getSettings(), await getProjects(), await getExperience()])
  expect(text).not.toMatch(/[\u2014\u2013\u2018\u2019\u201C\u201D]/)
})
