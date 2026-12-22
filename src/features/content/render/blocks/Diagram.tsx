import { parse as parseYaml } from 'yaml'

interface DiagramProps {
  readonly kind: string
  readonly spec: string
}

type Spec = Record<string, unknown>

const label = (v: unknown): string | null => {
  if (typeof v === 'string') return v
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>
    const first = o.label ?? o.question ?? o.date
    const note = o.note ?? o.value ?? o.hole ?? o.result
    if (typeof first === 'string') return typeof note === 'string' ? `${first}: ${note}` : first
  }
  return null
}

/**
 * Typed diagram (buildPlan §9.6). Until Phase 5 draws them, a diagram renders as a quiet,
 * readable outline of its spec, with its caption, so the post reads fully today.
 */
export function Diagram({ kind, spec }: DiagramProps) {
  let data: Spec = {}
  try {
    data = (parseYaml(spec) as Spec | null) ?? {}
  } catch {
    data = {}
  }
  const title = typeof data.title === 'string' ? data.title : kind
  const caption = typeof data.caption === 'string' ? data.caption : null
  const listKey = ['steps', 'parts', 'layers', 'events', 'rings', 'nodes', 'sides'].find((k) =>
    Array.isArray(data[k])
  )
  const items = listKey
    ? (data[listKey] as unknown[]).map(label).filter((x): x is string => Boolean(x))
    : []

  return (
    <figure className="diagram" data-kind={kind}>
      <div className="diagram-body" role="img" aria-label={`${title}. ${items.join('. ')}`}>
        <p className="diagram-title">{title}</p>
        {items.length > 0 && (
          <ol>
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        )}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
