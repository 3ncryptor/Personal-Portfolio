import { describe, expect, test } from 'vitest'

import { formatStars, repoPath } from '@/features/projects/github'
import { getAdjacentProjects, getProject, getProjects } from '@/features/projects/queries'

describe('repoPath', () => {
  test('reads owner/repo from GitHub URLs', () => {
    expect(repoPath('https://github.com/3ncryptor/MailSender')).toBe('3ncryptor/MailSender')
    expect(repoPath('https://github.com/a/b.git')).toBe('a/b')
    expect(repoPath('https://github.com/a/b/tree/main')).toBe('a/b')
  })

  test('rejects other hosts, missing repos and odd characters', () => {
    expect(repoPath('https://gitlab.com/a/b')).toBeNull()
    expect(repoPath('https://github.com/onlyowner')).toBeNull()
    expect(repoPath('https://github.com/a/b%2F..')).toBeNull()
    expect(repoPath('nope')).toBeNull()
  })
})

describe('formatStars', () => {
  test('matches how GitHub shows counts', () => {
    expect(formatStars(950)).toBe('950')
    expect(formatStars(1000)).toBe('1k')
    expect(formatStars(1250)).toBe('1.3k')
    expect(formatStars(12_400)).toBe('12k')
  })
})

describe('project queries', () => {
  test('filter by stage and find neighbours in display order', async () => {
    const all = await getProjects()
    const live = await getProjects({ stage: 'live' })
    expect(live.every((p) => p.stage === 'live')).toBe(true)
    const first = all[0]
    if (!first) throw new Error('no projects')
    const { previous, next } = await getAdjacentProjects(first.slug)
    expect(previous).toBeNull()
    expect(next?.slug).toBe(all[1]?.slug)
    expect(await getProject('does-not-exist')).toBeNull()
  })
})
