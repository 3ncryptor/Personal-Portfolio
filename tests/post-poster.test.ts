import { describe, expect, test } from 'vitest'

import { parse } from '@/features/content/pipeline/parse'
import { frontMatterSchema } from '@/features/content/dialect/frontmatter'
import { buildPoster, POSTER_ACCENTS } from '@/features/posts/poster'

const meta = (extra: Record<string, unknown>) =>
  frontMatterSchema.parse({ title: 'T', type: 'Note', dek: 'D', date: '2026-01-01', ...extra })

const body = [
  '```terminal',
  '$ whoami',
  'root',
  '> caption: not shown on the poster',
  '```',
  '',
  ':::pullquote',
  'The lock and the key became the same symbol.',
  ':::'
].join('\n')

describe('post posters', () => {
  test('a terminal poster takes the first terminal block (no caption) and the first pull quote', () => {
    const p = buildPoster(meta({ poster: { style: 'terminal' }, accent: 'coral' }), parse(body))
    expect(p).toEqual({
      style: 'terminal',
      accent: POSTER_ACCENTS.coral,
      lines: ['$ whoami', 'root'],
      quote: 'The lock and the key became the same symbol.'
    })
  })

  test('a quote poster takes the first pull quote', () => {
    const p = buildPoster(meta({ poster: { style: 'quote' } }), parse(body))
    expect(p).toMatchObject({
      style: 'quote',
      quote: 'The lock and the key became the same symbol.'
    })
  })

  test('falls back to the title when the chosen source is missing, and to slate for unknown accents', () => {
    const p = buildPoster(meta({ poster: { style: 'quote' }, accent: 'nope' }), parse('Just text.'))
    expect(p).toEqual({ style: 'type', accent: POSTER_ACCENTS.slate })
  })

  test('a metric poster needs both a value and a label', () => {
    expect(buildPoster(meta({ poster: { style: 'metric', value: '42' } }), parse('x')).style).toBe(
      'type'
    )
    expect(
      buildPoster(meta({ poster: { style: 'metric', value: '42', label: 'bytes' } }), parse('x'))
    ).toMatchObject({ style: 'metric', value: '42', label: 'bytes' })
  })
})
