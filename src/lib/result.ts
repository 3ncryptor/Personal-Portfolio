import type { ZodError } from 'zod'

/** Error codes for every server action and JSON route (buildPlan Appendix D). */
export const ERROR_CODES = [
  'VALIDATION',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'SLOT_TAKEN',
  'RATE_LIMITED',
  'IN_USE',
  'TOO_LARGE',
  'UNSUPPORTED',
  'INTEGRATION_DOWN',
  'INTERNAL'
] as const
export type ErrorCode = (typeof ERROR_CODES)[number]

export interface ResultError {
  code: ErrorCode
  message: string
  fields?: Record<string, string>
}

/** The envelope (buildPlan §13.1). Internals never reach the client; they go to the logger. */
export type Result<T> = { ok: true; data: T } | { ok: false; error: ResultError }

export function ok<T>(data: T): Result<T> {
  return { ok: true, data }
}

export function fail(
  code: ErrorCode,
  message: string,
  fields?: Record<string, string>
): Result<never> {
  return { ok: false, error: fields ? { code, message, fields } : { code, message } }
}

/** A Zod failure as a VALIDATION result, one message per field (first issue wins). */
export function fromZodError(error: ZodError): Result<never> {
  const fields: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_'
    fields[key] ??= issue.message
  }
  return fail('VALIDATION', 'Some fields need a second look.', fields)
}
