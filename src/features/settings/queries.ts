import { settings } from '@content/settings'

import { type Segment, type Settings, settingsSchema } from './schema'

type ParsedSegment = ReturnType<typeof settingsSchema.parse>['bio'][number][number]

/**
 * Hidden glyphs lose their text here, on the server, before any page or serializer sees them
 * (buildPlan §9.7). Revealed glyphs become plain text.
 */
export function stripSegments(bio: ParsedSegment[][]): Segment[][] {
  let n = 0
  return bio.map((paragraph) =>
    paragraph.map((segment): Segment => {
      if (typeof segment === 'string' || !('glyph' in segment)) return segment
      if (segment.state === 'revealed') return segment.glyph
      n += 1
      return { glyph: { id: `bio-${n}`, length: segment.glyph.length, lines: segment.lines } }
    })
  )
}

/** The only way pages read settings (D35). P7 swaps the inside for MongoDB; callers stay the same. */
export async function getSettings(): Promise<Settings> {
  const parsed = settingsSchema.parse(settings)
  return Promise.resolve({ ...parsed, bio: stripSegments(parsed.bio) })
}
