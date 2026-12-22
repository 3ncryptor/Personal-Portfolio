import { describe, expect, test } from 'vitest'

import { buildProjectBody, loadProjectBody } from '@/features/projects/body'

const valid = `:::lead
A tool that does one thing.
:::

:::metrics
- **3** commands
- **0** config files
:::

::chapter[Overview]

## The problem

Plain text.
`

describe('project write-ups', () => {
  test('need no front matter and expose a table of contents', () => {
    const body = buildProjectBody('demo', valid)
    expect(body.toc.some((t) => t.text === 'The problem')).toBe(true)
    expect(body.tree.children.length).toBeGreaterThan(0)
  })

  test('fail the build with the file name when something is wrong', () => {
    expect(() => buildProjectBody('demo', '## Hi\n\n[bad](javascript:alert(1))')).toThrow(
      /content\/projects\/demo\.md/
    )
  })

  test('are null when missing, and refuse odd slugs', () => {
    expect(loadProjectBody('no-such-project')).toBeNull()
    expect(loadProjectBody('../../etc/passwd')).toBeNull()
  })
})
