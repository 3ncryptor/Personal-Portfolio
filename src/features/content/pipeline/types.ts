/** Problems found while deriving a post. Errors block publishing (and the build); warnings don't. */
export interface Issue {
  level: 'error' | 'warning'
  message: string
  line?: number
}

export interface TocEntry {
  depth: 2 | 3
  text: string
  id: string
}

export interface Chapter {
  number: number
  /** "01", "02" … as shown on the rail. */
  label: string
  name: string
  title: string
  id: string
}

/** What the public may know about a hidden glyph: never its text (buildPlan §9.7). */
export interface GlyphPlaceholder {
  id: string
  length: number
  lines: string[]
}
