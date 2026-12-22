import { expect, test } from 'vitest'

import { settings } from '../content/settings'
import { settingsSchema } from '../src/features/settings/schema'

test('content/settings.ts matches the settings schema', () => {
  expect(() => settingsSchema.parse(settings)).not.toThrow()
})

test('the schema rejects a bad email', () => {
  expect(() => settingsSchema.parse({ ...settings, email: 'not-an-email' })).toThrow()
})

import { stripSegments } from '../src/features/settings/queries'

test('hidden glyphs in the bio lose their text; revealed ones become plain text', () => {
  const bio = settingsSchema.parse({
    ...settings,
    bio: [
      [
        'On the side: ',
        { glyph: 'Project Orbit', lines: ['not yet'] },
        ' and ',
        { glyph: 'DevStack', state: 'revealed' }
      ]
    ]
  }).bio
  const out = stripSegments(bio)
  expect(JSON.stringify(out)).not.toContain('Project Orbit')
  expect(out[0]).toEqual([
    'On the side: ',
    { glyph: { id: 'bio-1', length: 13, lines: ['not yet'] } },
    ' and ',
    'DevStack'
  ])
})
