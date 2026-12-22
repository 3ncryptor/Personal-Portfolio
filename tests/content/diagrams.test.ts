import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, test } from 'vitest'

import { parseDiagram, walkDecision } from '@/features/content/render/diagrams/schema'

const post = readFileSync(
  path.join(process.cwd(), 'content', 'posts', 'alpine-ssh-root-bypass.md'),
  'utf8'
)
const blocks = [...post.matchAll(/```diagram (\w+)\n([\s\S]*?)```/g)].map((m) => ({
  kind: m[1] ?? '',
  spec: m[2] ?? ''
}))

describe('diagrams', () => {
  test('every diagram in the Alpine post parses into its typed spec', () => {
    expect(blocks.map((b) => b.kind)).toEqual([
      'flow',
      'anatomy',
      'compare',
      'layers',
      'timeline',
      'radius',
      'decision'
    ])
    for (const b of blocks) expect(parseDiagram(b.kind, b.spec), b.kind).not.toBeNull()
  })

  test('unknown kinds and invalid specs fall back (null) instead of throwing', () => {
    expect(parseDiagram('sankey', 'title: x')).toBeNull()
    expect(parseDiagram('flow', 'title: x\nsteps: []')).toBeNull()
    expect(parseDiagram('flow', ': : not yaml [')).toBeNull()
  })

  test('the decision tree walks its yes answers, with each no as an exit', () => {
    const block = blocks.find((b) => b.kind === 'decision')
    const parsed = block && parseDiagram('decision', block.spec)
    if (!parsed || parsed.kind !== 'decision') throw new Error('decision did not parse')
    const { steps, end } = walkDecision(parsed.data)
    expect(steps).toHaveLength(4)
    expect(steps.every((s) => s.no?.label === 'Not affected')).toBe(true)
    expect(end).toEqual({ label: 'Exposed: patch now', tone: 'danger' })
  })

  test('a cycle in a decision tree stops instead of looping', () => {
    const { steps } = walkDecision({
      title: 't',
      root: 'a',
      nodes: [
        { id: 'a', question: 'A?', yes: 'b', no: 'x' },
        { id: 'b', question: 'B?', yes: 'a', no: 'x' }
      ],
      leaves: [{ id: 'x', label: 'Out', tone: 'ok' }]
    })
    expect(steps).toHaveLength(2)
  })
})
