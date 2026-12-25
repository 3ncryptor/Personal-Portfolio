/**
 * The seven diagram kinds, drawn in HTML and CSS in the site's tokens: real text (readable,
 * selectable, searchable), reflowing on phones, following light and dark themes.
 */
import type { z } from 'zod'

import type {
  anatomySchema,
  compareSchema,
  decisionSchema,
  flowSchema,
  layersSchema,
  radiusSchema,
  timelineSchema
} from './schema'
import { walkDecision } from './schema'

type Of<S extends z.ZodType> = { readonly data: z.infer<S> }

export function Flow({ data }: Of<typeof flowSchema>) {
  return (
    <ol className="dg-flow" data-direction={data.direction}>
      {data.steps.map((s, i) => (
        <li key={s.label} className="dg-node" data-tone={s.tone}>
          <span className="dg-step">{i + 1}</span>
          <span className="dg-label">{s.label}</span>
          {s.note && <span className="dg-note">{s.note}</span>}
        </li>
      ))}
    </ol>
  )
}

export function Anatomy({ data }: Of<typeof anatomySchema>) {
  const marked = data.parts.find((p) => p.highlight && p.note)
  return (
    <div className="dg-anatomy">
      <ol className="dg-fields">
        {data.parts.map((p, i) => (
          <li key={p.label} data-highlight={p.highlight || undefined}>
            <code className="dg-value">{p.value}</code>
            {i < data.parts.length - 1 && (
              <span className="dg-colon" aria-hidden="true">
                :
              </span>
            )}
            <span className="dg-field-label">{p.label}</span>
          </li>
        ))}
      </ol>
      {marked && (
        <p className="dg-callout">
          <code>{marked.value}</code> {marked.note}
        </p>
      )}
    </div>
  )
}

export function Compare({ data }: Of<typeof compareSchema>) {
  return (
    <div className="dg-compare">
      {data.input && (
        <p className="dg-input">
          <code>{data.input}</code>
        </p>
      )}
      <div
        className="dg-sides"
        style={{ gridTemplateColumns: `repeat(${data.sides.length}, 1fr)` }}
      >
        {data.sides.map((side) => (
          <div key={side.label} className="dg-side" data-tone={side.tone}>
            <p className="dg-side-label">{side.label}</p>
            <ol className="dg-side-steps">
              {side.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p className="dg-result">{side.result}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Layers({ data }: Of<typeof layersSchema>) {
  return (
    <div className="dg-layers">
      <p className="dg-threat">{data.threat}</p>
      <ol className="dg-slabs">
        {data.layers.map((l) => (
          <li key={l.label} className="dg-slab">
            <span className="dg-slab-label">{l.label}</span>
            <span className="dg-hole" aria-hidden="true" />
            <span className="dg-slab-hole">{l.hole}</span>
          </li>
        ))}
      </ol>
      <p className="dg-outcome">{data.outcome}</p>
    </div>
  )
}

export function Timeline({ data }: Of<typeof timelineSchema>) {
  return (
    <ol className="dg-timeline">
      {data.events.map((e, i) => (
        <li key={`${e.date}-${e.label}`} data-last={i === data.events.length - 1 || undefined}>
          <span className="dg-date">{e.date}</span>
          <span className="dg-dot" aria-hidden="true" />
          <span className="dg-label">{e.label}</span>
          {e.note && <span className="dg-note">{e.note}</span>}
        </li>
      ))}
    </ol>
  )
}

export function Radius({ data }: Of<typeof radiusSchema>) {
  // Outermost ring first in the markup, so each ring visually contains the next.
  const rings = data.rings.toReversed()
  const nest = (index: number): React.ReactNode => {
    const ring = rings[index]
    if (!ring) {
      return <p className="dg-center">{data.center}</p>
    }
    return (
      <div className="dg-ring" data-depth={index}>
        <p className="dg-ring-label">{ring.label}</p>
        <ul className="dg-ring-items">
          {ring.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {nest(index + 1)}
      </div>
    )
  }
  return <div className="dg-radius">{nest(0)}</div>
}

export function Decision({ data }: Of<typeof decisionSchema>) {
  const { steps, end } = walkDecision(data)
  return (
    <div className="dg-decision">
      <ol className="dg-questions">
        {steps.map((s) => (
          <li key={s.question}>
            <p className="dg-question">{s.question}</p>
            {s.no && (
              <p className="dg-exit" data-tone={s.no.tone}>
                <span className="dg-answer">No</span> {s.no.label}
              </p>
            )}
            <span className="dg-yes" aria-hidden="true">
              Yes
            </span>
          </li>
        ))}
      </ol>
      {end && (
        <p className="dg-end" data-tone={end.tone}>
          {end.label}
        </p>
      )}
    </div>
  )
}
