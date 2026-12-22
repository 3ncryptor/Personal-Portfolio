import { z } from 'zod'

/**
 * A run of rich text as authored: plain, a highlighted phrase (the three chip tones in
 * design-preview.html), or a glyph whose real text stays hidden until revealed (buildPlan §9.7).
 */
export const segmentInputSchema = z.union([
  z.string(),
  z.object({
    text: z.string().min(1),
    tone: z.enum(['a', 'b', 'c']),
    href: z.string().optional()
  }),
  z.object({
    glyph: z.string().min(1),
    state: z.enum(['hidden', 'revealed']).default('hidden'),
    lines: z.array(z.string().min(1)).default([])
  })
])
export type SegmentInput = z.input<typeof segmentInputSchema>

/** A run of rich text as pages see it: hidden glyphs carry only a placeholder, never their text. */
export type Segment =
  | string
  | { text: string; tone: 'a' | 'b' | 'c'; href?: string | undefined }
  | { glyph: { id: string; length: number; lines: string[] } }

/** Site settings (buildPlan §11 `settings`). Same shape in content/ now and MongoDB from P7. */
export const settingsSchema = z.object({
  name: z.string().min(1),
  headline: z.string().min(1),
  location: z.string().min(1),
  timeZone: z.string().min(1),
  studio: z.object({ name: z.string().min(1), url: z.url().optional() }),
  /** Intro paragraphs; highlighted phrases carry the voice. */
  bio: z.array(z.array(segmentInputSchema).min(1)).min(1).max(4),
  /** One line under the intro: what is on the bench right now. */
  now: z.string().min(1),
  /** Short facts for the avatar hover card (3–5). */
  facts: z.array(z.string().min(1)).min(3).max(5),
  /** The tools marquee. */
  tools: z.array(z.string().min(1)).min(4),
  email: z.email(),
  bookingUrl: z.url().optional(),
  links: z.object({ github: z.url(), linkedin: z.url(), x: z.url() })
})

/** Settings as authored in content/ (may contain hidden glyph text). */
export type SettingsInput = z.input<typeof settingsSchema>

/** Settings as pages see them: glyphs stripped (buildPlan §9.7). */
export type Settings = Omit<z.infer<typeof settingsSchema>, 'bio'> & { bio: Segment[][] }
