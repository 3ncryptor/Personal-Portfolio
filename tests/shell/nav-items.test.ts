import { describe, expect, test } from 'vitest'

import { activeSection, itemHref, NAV_ITEMS } from '../../src/features/shell/nav-items'

const item = (section: string) => {
  const found = NAV_ITEMS.find((i) => i.section === section)
  if (!found) throw new Error(`no nav item ${section}`)
  return found
}

describe('itemHref', () => {
  test('on home, sections scroll in place', () => {
    expect(itemHref(item('projects'), true)).toBe('#projects')
    expect(itemHref(item('experience'), true)).toBe('#experience')
  })

  test('away from home, sections open their page', () => {
    expect(itemHref(item('projects'), false)).toBe('/projects')
    expect(itemHref(item('experience'), false)).toBe('/#experience')
  })

  test('pages always open the page, even on home', () => {
    expect(itemHref(item('shelf'), true)).toBe('/shelf')
  })
})

describe('activeSection', () => {
  test('on home it follows the section in view', () => {
    expect(activeSection('/', 'writing')).toBe('writing')
  })

  test('pages and their children mark their own item', () => {
    expect(activeSection('/projects', 'intro')).toBe('projects')
    expect(activeSection('/projects/kestrel', 'intro')).toBe('projects')
    expect(activeSection('/writing/alpine-ssh-root-bypass', 'intro')).toBe('writing')
    expect(activeSection('/shelf', 'intro')).toBe('shelf')
  })

  test('pages outside the nav mark nothing', () => {
    expect(activeSection('/privacy', 'intro')).toBeNull()
    expect(activeSection('/wp-admin', 'intro')).toBeNull()
  })
})
