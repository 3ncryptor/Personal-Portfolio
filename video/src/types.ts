/** Everything a reel shows. Built by scripts/build-data.ts from the site's own content. */
export interface ReelStep {
  readonly label: string
  readonly note: string | null
  readonly ok: boolean
}

export interface ReelMetric {
  readonly value: string
  readonly label: string
}

export type ReelDemo =
  | { readonly kind: 'site'; readonly image: string; readonly url: string; readonly ratio: number }
  | { readonly kind: 'terminal'; readonly lines: readonly string[] }
  | null

export interface ReelData {
  readonly slug: string
  readonly name: string
  readonly kind: string
  readonly tagline: string
  readonly problem: string
  readonly steps: readonly ReelStep[]
  readonly metrics: readonly ReelMetric[]
  readonly stack: readonly string[]
  readonly link: string | null
  readonly demo: ReelDemo
}
