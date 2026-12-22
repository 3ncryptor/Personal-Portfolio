/**
 * Typed diagrams (buildPlan §9.6): one Zod schema per kind. A post writes a fenced block,
 * ```diagram <kind>, with a YAML spec; a spec that fails its schema falls back to a plain
 * outline, so a typo never breaks a post.
 */
import { parse as parseYaml } from 'yaml'
import { z } from 'zod'

const tone = z.enum(['ok', 'danger', 'neutral']).default('neutral')
const base = { title: z.string().min(1), caption: z.string().optional() }

export const flowSchema = z.object({
  ...base,
  direction: z.enum(['row', 'column']).default('row'),
  steps: z.array(z.object({ label: z.string(), note: z.string().optional(), tone })).min(2)
})

export const anatomySchema = z.object({
  ...base,
  parts: z
    .array(
      z.object({
        label: z.string(),
        value: z.string(),
        note: z.string().optional(),
        highlight: z.boolean().default(false)
      })
    )
    .min(2)
})

export const compareSchema = z.object({
  ...base,
  input: z.string().optional(),
  sides: z
    .array(
      z.object({ label: z.string(), steps: z.array(z.string()).min(1), result: z.string(), tone })
    )
    .min(2)
    .max(3)
})

export const layersSchema = z.object({
  ...base,
  threat: z.string(),
  outcome: z.string().default('Through to root'),
  layers: z.array(z.object({ label: z.string(), hole: z.string() })).min(2)
})

export const timelineSchema = z.object({
  ...base,
  events: z
    .array(z.object({ date: z.string(), label: z.string(), note: z.string().optional() }))
    .min(2)
})

export const radiusSchema = z.object({
  ...base,
  center: z.string(),
  rings: z
    .array(z.object({ label: z.string(), items: z.array(z.string()).min(1) }))
    .min(1)
    .max(4)
})

export const decisionSchema = z.object({
  ...base,
  root: z.string(),
  nodes: z
    .array(z.object({ id: z.string(), question: z.string(), yes: z.string(), no: z.string() }))
    .min(1),
  leaves: z.array(z.object({ id: z.string(), label: z.string(), tone })).min(1)
})

export const DIAGRAM_SCHEMAS = {
  flow: flowSchema,
  anatomy: anatomySchema,
  compare: compareSchema,
  layers: layersSchema,
  timeline: timelineSchema,
  radius: radiusSchema,
  decision: decisionSchema
} as const

export type DiagramKind = keyof typeof DIAGRAM_SCHEMAS
export type DiagramSpec = {
  [K in DiagramKind]: { kind: K; data: z.infer<(typeof DIAGRAM_SCHEMAS)[K]> }
}[DiagramKind]

export const isDiagramKind = (kind: string): kind is DiagramKind => kind in DIAGRAM_SCHEMAS

/** Parses a fenced diagram block; null when the kind is unknown or the spec is invalid. */
export function parseDiagram(kind: string, source: string): DiagramSpec | null {
  if (!isDiagramKind(kind)) return null
  let raw: unknown
  try {
    raw = parseYaml(source)
  } catch {
    return null
  }
  const result = DIAGRAM_SCHEMAS[kind].safeParse(raw)
  return result.success ? ({ kind, data: result.data } as DiagramSpec) : null
}

export interface DecisionStep {
  readonly question: string
  /** Where "no" leads: a leaf label and tone, or another question. */
  readonly no: { readonly label: string; readonly tone: 'ok' | 'danger' | 'neutral' } | null
}

/**
 * Walks a decision tree along its "yes" answers, the way the reader works it top to bottom.
 * Returns the questions in order, each with its "no" exit, and where the last "yes" ends.
 * Stops on a cycle or an unknown id rather than looping.
 */
export function walkDecision(d: z.infer<typeof decisionSchema>): {
  readonly steps: readonly DecisionStep[]
  readonly end: { readonly label: string; readonly tone: 'ok' | 'danger' | 'neutral' } | null
} {
  const nodes = new Map(d.nodes.map((n) => [n.id, n]))
  const leaves = new Map(d.leaves.map((l) => [l.id, l]))
  const steps: DecisionStep[] = []
  const seen = new Set<string>()
  let id: string | undefined = d.root
  while (id && nodes.has(id) && !seen.has(id)) {
    seen.add(id)
    const node = nodes.get(id)
    if (!node) break
    const no = leaves.get(node.no)
    steps.push({ question: node.question, no: no ? { label: no.label, tone: no.tone } : null })
    id = node.yes
  }
  const leaf = id ? leaves.get(id) : undefined
  return { steps, end: leaf ? { label: leaf.label, tone: leaf.tone } : null }
}
