import { parse as parseYaml } from 'yaml'

import { Anatomy, Compare, Decision, Flow, Layers, Radius, Timeline } from '../diagrams/Diagrams'
import { type DiagramSpec, parseDiagram } from '../diagrams/schema'

interface DiagramProps {
  readonly kind: string
  readonly spec: string
}

function Drawn({ spec }: { readonly spec: DiagramSpec }) {
  switch (spec.kind) {
    case 'flow':
      return <Flow data={spec.data} />
    case 'anatomy':
      return <Anatomy data={spec.data} />
    case 'compare':
      return <Compare data={spec.data} />
    case 'layers':
      return <Layers data={spec.data} />
    case 'timeline':
      return <Timeline data={spec.data} />
    case 'radius':
      return <Radius data={spec.data} />
    case 'decision':
      return <Decision data={spec.data} />
  }
}

const outlineLabel = (v: unknown): string | null => {
  if (typeof v === 'string') return v
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>
    const first = o.label ?? o.question ?? o.date
    const note = o.note ?? o.value ?? o.hole ?? o.result
    if (typeof first === 'string') return typeof note === 'string' ? `${first}: ${note}` : first
  }
  return null
}

/** A spec that fails its schema still reads: a plain outline with its caption. */
function Outline({ kind, spec }: DiagramProps) {
  let data: Record<string, unknown> = {}
  try {
    data = (parseYaml(spec) as Record<string, unknown> | null) ?? {}
  } catch {
    data = {}
  }
  const listKey = ['steps', 'parts', 'layers', 'events', 'rings', 'nodes', 'sides'].find((k) =>
    Array.isArray(data[k])
  )
  const items = listKey
    ? (data[listKey] as unknown[]).map(outlineLabel).filter((x): x is string => Boolean(x))
    : []
  return (
    <div className="diagram-outline">
      <p className="diagram-title">{typeof data.title === 'string' ? data.title : kind}</p>
      {items.length > 0 && (
        <ol>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      )}
    </div>
  )
}

function readCaption(spec: string): string | null {
  try {
    const raw = parseYaml(spec) as Record<string, unknown> | null
    return typeof raw?.caption === 'string' ? raw.caption : null
  } catch {
    return null
  }
}

/** A typed diagram (buildPlan §9.6): drawn when its spec is valid, an outline when not. */
export function Diagram({ kind, spec }: DiagramProps) {
  const parsed = parseDiagram(kind, spec)
  const caption = readCaption(spec)
  const title = parsed?.data.title ?? kind
  return (
    <figure className="diagram" data-kind={kind} aria-label={title}>
      <div className="diagram-body">
        {parsed ? (
          <>
            <p className="diagram-title">{title}</p>
            <Drawn spec={parsed} />
          </>
        ) : (
          <Outline kind={kind} spec={spec} />
        )}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
