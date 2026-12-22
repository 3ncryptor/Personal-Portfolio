import { describe, expect, test } from 'vitest'

import { derive } from '../../src/features/content/pipeline/derive'

const POST = `---
title: A password that's too long should fail
type: Tech deep-dive
dek: An account you locked just let a stranger in.
date: 2026-12-01
topics: [security, linux]
---

::chapter[The Tuesday]
## Something else is using your server

:::lead
It's a Tuesday. On the side I'm building :glyph[Project Orbit]{state=hidden length=8 lines="not yet|day 7"}.
:::

### The first clue

\`\`\`terminal
$ grep '^root:' /etc/shadow
root:[!*!]:19987:0:::::
\`\`\`

::chapter[The fix]
## Patch it

Revealed: :glyph[DevStack]{state=revealed}.
`

describe('derive', () => {
  const d = derive(POST)

  test('reads front matter with defaults', () => {
    expect(d.meta).toMatchObject({
      title: "A password that's too long should fail",
      topics: ['security', 'linux']
    })
    expect(d.meta?.visibility).toBe('public')
    expect(d.issues).toEqual([])
  })

  test('numbers chapters and takes the next ## as the title', () => {
    expect(d.chapters).toEqual([
      {
        number: 1,
        label: '01',
        name: 'The Tuesday',
        title: 'Something else is using your server',
        id: 'something-else-is-using-your-server'
      },
      { number: 2, label: '02', name: 'The fix', title: 'Patch it', id: 'patch-it' }
    ])
  })

  test('builds the table of contents from ## and ###', () => {
    expect(d.toc.map((t) => [t.depth, t.id])).toEqual([
      [2, 'something-else-is-using-your-server'],
      [3, 'the-first-clue'],
      [2, 'patch-it']
    ])
  })

  test('hidden glyph text never reaches any public output', () => {
    expect(JSON.stringify(d.tree)).not.toContain('Project Orbit')
    expect(d.plainText).not.toContain('Project Orbit')
    expect(d.markdownPublic).not.toContain('Project Orbit')
    expect(d.markdownPublic).toContain('░░░░░░░░')
    expect(d.glyphs).toEqual([{ id: 'g1', length: 8, lines: ['not yet', 'day 7'] }])
  })

  test('revealed glyphs stay readable', () => {
    expect(d.plainText).toContain('DevStack')
  })

  test('counts words and adds time for code', () => {
    expect(d.wordCount).toBeGreaterThan(10)
    expect(d.readingMinutes).toBeGreaterThanOrEqual(1)
  })
})

describe('validation', () => {
  const base = '---\ntitle: T\ntype: Note\ndek: D\ndate: 2026-12-01\n---\n'

  test('missing front matter fields are errors', () => {
    const d = derive('---\ntitle: T\n---\nHello')
    expect(d.meta).toBeNull()
    expect(d.issues.filter((i) => i.level === 'error').length).toBeGreaterThan(0)
  })

  test('raw HTML is dropped with a warning', () => {
    const d = derive(`${base}\n<script>alert(1)</script>\n\nText`)
    expect(JSON.stringify(d.tree)).not.toContain('<script>')
    expect(d.issues.some((i) => i.level === 'warning' && i.message.includes('Raw HTML'))).toBe(true)
  })

  test('images need alt text, and script URLs are errors', () => {
    const d = derive(`${base}\n![](cloudinary:x)\n\n[click](javascript:alert(1))`)
    const errors = d.issues.filter((i) => i.level === 'error').map((i) => i.message)
    expect(errors).toEqual(
      expect.arrayContaining(['Image without alt text.', expect.stringContaining('Unsafe URL')])
    )
  })

  test('unknown directives are warnings, not errors', () => {
    const d = derive(`${base}\n:::sparkle\nHi\n:::`)
    expect(d.issues).toEqual([
      expect.objectContaining({ level: 'warning', message: 'Unknown directive "sparkle".' })
    ])
  })
})

test('times like 3:14 stay plain text instead of becoming directives', () => {
  const d = derive(
    '---\ntitle: T\ntype: Note\ndek: D\ndate: 2026-12-01\n---\n\nOpen since 3:14 and 19:40, then :sparkle[x].'
  )
  expect(d.plainText).toContain('3:14 and 19:40')
  expect(d.issues).toEqual([expect.objectContaining({ message: 'Unknown directive "sparkle".' })])
})

test('images must be local /images/ files or cloudinary references, with alt text', () => {
  const base = '---\ntitle: T\ntype: Note\ndek: D\ndate: 2026-12-01\n---\n\n'
  const ok = derive(
    `${base}![A desk](/images/posts/t/desk.webp "My desk")\n\n![Remote](cloudinary:portfolio/x)`
  )
  expect(ok.issues).toEqual([])
  const bad = derive(`${base}![Hotlinked](https://example.com/a.webp)\n\n![Script](/images/a.svg)`)
  expect(bad.issues.filter((i) => i.level === 'error')).toHaveLength(2)
})
