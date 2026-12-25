/**
 * Structured JSON logs (buildPlan §25), one line per event. Never log personal data: no emails,
 * names, IP addresses or message bodies. Pass ids and counts instead.
 */
type Level = 'debug' | 'info' | 'warn' | 'error'
type Fields = Record<string, string | number | boolean | null | undefined>

const REDACTED_KEYS = /email|name|ip|address|phone|message|body|token|secret|password|cookie/i

function scrub(fields: Fields): Fields {
  const out: Fields = {}
  for (const [key, value] of Object.entries(fields))
    out[key] = REDACTED_KEYS.test(key) ? '[redacted]' : value
  return out
}

function write(level: Level, event: string, fields: Fields = {}): void {
  if (level === 'debug' && process.env.NODE_ENV === 'production') return
  const line = JSON.stringify({ time: new Date().toISOString(), level, event, ...scrub(fields) })
  if (level === 'error') console.error(line)
  else if (level === 'warn') console.warn(line)
  else console.log(line)
}

export const logger = {
  debug: (event: string, fields?: Fields) => write('debug', event, fields),
  info: (event: string, fields?: Fields) => write('info', event, fields),
  warn: (event: string, fields?: Fields) => write('warn', event, fields),
  error: (event: string, fields?: Fields) => write('error', event, fields)
}
