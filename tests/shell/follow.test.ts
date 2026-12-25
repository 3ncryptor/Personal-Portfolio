import { describe, expect, test } from 'vitest'

import {
  asSentence,
  buildFollowProfiles,
  linkedinPath,
  xFollowIntent,
  xHandle
} from '@/features/shell/follow'

const avatar = { src: '/a.jpg', srcSet: '/a.jpg 1x' }
const source = {
  name: 'Aryan Vibhuti',
  headline: 'a backend and infrastructure developer',
  location: 'New Delhi, India',
  studio: { name: 'BellCurve Studio' },
  links: { x: 'https://x.com/3ncryptor', linkedin: 'https://www.linkedin.com/in/aryan-vibhuti/' }
}

describe('xHandle', () => {
  test('reads the handle from x.com and twitter.com profile URLs', () => {
    expect(xHandle('https://x.com/3ncryptor')).toBe('3ncryptor')
    expect(xHandle('https://twitter.com/3ncryptor/')).toBe('3ncryptor')
  })

  test('returns null for other hosts, missing or invalid handles, and bad URLs', () => {
    expect(xHandle('https://evil.com/3ncryptor')).toBeNull()
    expect(xHandle('https://notx.com/3ncryptor')).toBeNull()
    expect(xHandle('https://x.com/')).toBeNull()
    expect(xHandle('https://x.com/has-dash')).toBeNull()
    expect(xHandle('not a url')).toBeNull()
  })
})

describe('linkedinPath', () => {
  test('reads the public profile path', () => {
    expect(linkedinPath('https://www.linkedin.com/in/aryan-vibhuti/')).toBe('in/aryan-vibhuti')
  })

  test('returns null for other hosts and non-profile pages', () => {
    expect(linkedinPath('https://linkedin.com.evil.io/in/x')).toBeNull()
    expect(linkedinPath('https://www.linkedin.com/company/x')).toBeNull()
  })
})

describe('xFollowIntent', () => {
  test('builds the follow dialog URL with an encoded handle', () => {
    expect(xFollowIntent('3ncryptor')).toBe('https://x.com/intent/follow?screen_name=3ncryptor')
    expect(xFollowIntent('a&b')).toContain('screen_name=a%26b')
  })
})

describe('asSentence', () => {
  test('drops a leading article and capitalises', () => {
    expect(asSentence('a backend and infrastructure developer')).toBe(
      'Backend and infrastructure developer'
    )
    expect(asSentence('an engineer')).toBe('Engineer')
    expect(asSentence('designer')).toBe('Designer')
  })
})

describe('buildFollowProfiles', () => {
  test('returns X then LinkedIn with static data from settings', () => {
    const [x, linkedin] = buildFollowProfiles(source, avatar)
    expect(x).toMatchObject({
      network: 'x',
      handle: '@3ncryptor',
      line: 'Backend and infrastructure developer. Founder, BellCurve Studio.',
      actionUrl: 'https://x.com/intent/follow?screen_name=3ncryptor',
      actionLabel: 'Follow'
    })
    expect(linkedin).toMatchObject({
      network: 'linkedin',
      handle: 'in/aryan-vibhuti',
      actionUrl: source.links.linkedin,
      actionLabel: 'Connect'
    })
  })

  test('skips X when its URL has no handle, and drops the studio when absent', () => {
    const profiles = buildFollowProfiles(
      { ...source, studio: undefined, links: { ...source.links, x: 'https://x.com/' } },
      avatar
    )
    expect(profiles.map((p) => p.network)).toEqual(['linkedin'])
    expect(profiles[0]?.line).toBe('Backend and infrastructure developer.')
  })
})
