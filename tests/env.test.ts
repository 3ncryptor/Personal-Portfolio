import { expect, test } from 'vitest'

import { envSchema } from '../src/lib/env'

test('accepts an empty environment, since every variable is optional in Phase 0', () => {
  expect(envSchema.parse({})).toEqual({})
})

test('accepts a valid SITE_URL', () => {
  expect(envSchema.parse({ SITE_URL: 'https://example.vercel.app' })).toEqual({
    SITE_URL: 'https://example.vercel.app'
  })
})

test('rejects a SITE_URL that is not a URL', () => {
  expect(() => envSchema.parse({ SITE_URL: 'not a url' })).toThrow()
})
