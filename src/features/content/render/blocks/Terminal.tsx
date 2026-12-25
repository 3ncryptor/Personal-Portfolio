import type { ReactNode } from 'react'

/**
 * Terminal fence (buildPlan Appendix A.3): `$ ` prompt, `[!…!]` danger, `[+…+]` success,
 * `# ` comment (whole line or trailing), `> caption:` as the last line.
 */
function marks(text: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /\[!(.+?)!\]|\[\+(.+?)\+\]/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index))
    out.push(
      m[1] !== undefined ? (
        <mark key={m.index} className="t-hot">
          {m[1]}
        </mark>
      ) : (
        <mark key={m.index} className="t-ok">
          {m[2]}
        </mark>
      )
    )
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

function line(raw: string, i: number): ReactNode {
  if (raw.startsWith('# '))
    return (
      <span key={i} className="t-comment">
        {raw}
      </span>
    )
  const comment = raw.match(/^(.*?\S)(\s{2,}# .*)$/)
  const body = comment ? (comment[1] ?? raw) : raw
  const content = body.startsWith('$ ') ? (
    <>
      <span className="t-prompt" aria-hidden="true">
        ${' '}
      </span>
      <span className="t-cmd">{marks(body.slice(2))}</span>
    </>
  ) : (
    marks(body)
  )
  return (
    <span key={i}>
      {content}
      {comment && <span className="t-comment">{comment[2]}</span>}
    </span>
  )
}

/** Terminal lines without the window, for posters (same markup as the post's own terminal). */
export function TerminalLines({ lines }: { readonly lines: readonly string[] }) {
  return (
    <code>
      {lines.map((l, i) => (
        <span key={i} className="t-line">
          {line(l, i)}
          {'\n'}
        </span>
      ))}
    </code>
  )
}

export function Terminal({ value }: { readonly value: string }) {
  const lines = value.split('\n')
  const captionLine = lines.at(-1)?.startsWith('> caption:') ? lines.pop() : undefined
  return (
    <figure className="terminal">
      <div className="terminal-bar" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <pre>
        <code>
          {lines.map((l, i) => (
            <span key={i} className="t-line">
              {line(l, i)}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
      {captionLine && <figcaption>{captionLine.replace(/^> caption:\s*/, '')}</figcaption>}
    </figure>
  )
}
