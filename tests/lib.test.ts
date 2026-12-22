import { afterEach, expect, test, vi } from 'vitest'
import { z } from 'zod'

import { logger } from '../src/lib/logger'
import { fail, fromZodError, ok } from '../src/lib/result'

afterEach(() => {
  vi.restoreAllMocks()
})

test('ok and fail build the envelope', () => {
  expect(ok(3)).toEqual({ ok: true, data: 3 })
  expect(fail('NOT_FOUND', 'Gone')).toEqual({
    ok: false,
    error: { code: 'NOT_FOUND', message: 'Gone' }
  })
})

test('a Zod error becomes VALIDATION with one message per field', () => {
  const parsed = z
    .object({ email: z.email(), age: z.number().min(18) })
    .safeParse({ email: 'x', age: 3 })
  if (parsed.success) throw new Error('expected a failure')
  const result = fromZodError(parsed.error)
  expect(result.ok).toBe(false)
  if (!result.ok) {
    expect(result.error.code).toBe('VALIDATION')
    expect(Object.keys(result.error.fields ?? {})).toEqual(['email', 'age'])
  }
})

test('the logger writes one JSON line and redacts personal fields', () => {
  const spy = vi.spyOn(console, 'log').mockImplementation(() => undefined)
  logger.info('lead_created', { leadId: 'l_1', email: 'someone@example.com' })
  const line = JSON.parse(spy.mock.calls[0]?.[0] as string) as Record<string, unknown>
  expect(line).toMatchObject({
    level: 'info',
    event: 'lead_created',
    leadId: 'l_1',
    email: '[redacted]'
  })
})
