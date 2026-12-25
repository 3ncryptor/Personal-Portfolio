/**
 * What the cursor can carry next to its label (CursorSticker.tsx draws it). Content names a
 * sticker as a short string, so it stays plain data:
 *   icon:chai | icon:mountain | icon:coffee   a small drawing
 *   logo:/images/…png                         a wide brand mark (BellCurve Studio)
 *   mark:/images/…png                         a square brand mark (DevClub)
 *   clock:Area/City[:CC]                      a live clock, with that country's flag (IN)
 *   cover:/images/…webp                       a book cover
 *   moon                                      tonight's moon, in its real phase
 * Tool logos come from data-cursor-glyph (an SVG path) and data-cursor-glyph-color instead.
 */
const STICKER_ICONS = ['chai', 'mountain', 'coffee'] as const
type StickerIcon = (typeof STICKER_ICONS)[number]

/** Countries with a drawn flag. */
export type Flag = 'IN'

export type Sticker =
  | { readonly kind: 'icon'; readonly name: StickerIcon }
  | { readonly kind: 'logo' | 'mark' | 'cover'; readonly src: string }
  | { readonly kind: 'clock'; readonly timeZone: string; readonly flag: Flag | null }
  | { readonly kind: 'moon' }
  | { readonly kind: 'glyph'; readonly path: string; readonly color: string }

export const STICKER_PATTERN =
  /^(icon:(chai|mountain|coffee)|(logo|mark):\/[\w\-/.]+\.(png|svg|webp)|clock:[A-Za-z_]+\/[A-Za-z_]+(:IN)?|cover:\/[\w\-/.]+\.(webp|png|jpg)|moon)$/

const isIcon = (v: string): v is StickerIcon => (STICKER_ICONS as readonly string[]).includes(v)

/** Reads a sticker from an element's data attributes; null when there is none or it is malformed. */
export function readSticker(el: HTMLElement): Sticker | null {
  const { cursorSticker, cursorGlyph, cursorGlyphColor } = el.dataset
  if (cursorGlyph && cursorGlyphColor && /^#[0-9a-f]{6}$/i.test(cursorGlyphColor))
    return { kind: 'glyph', path: cursorGlyph, color: cursorGlyphColor }
  if (!cursorSticker || !STICKER_PATTERN.test(cursorSticker)) return null
  if (cursorSticker === 'moon') return { kind: 'moon' }
  const at = cursorSticker.indexOf(':')
  const kind = cursorSticker.slice(0, at)
  const value = cursorSticker.slice(at + 1)
  if (kind === 'icon' && isIcon(value)) return { kind, name: value }
  if (kind === 'logo' || kind === 'mark' || kind === 'cover') return { kind, src: value }
  if (kind === 'clock') {
    const [area, city, country] = value.split(/[/:]/)
    return { kind, timeZone: `${area}/${city}`, flag: country === 'IN' ? 'IN' : null }
  }
  return null
}

/** A stable key, so the cursor only re-renders when the sticker really changes. */
export function stickerKey(s: Sticker | null): string {
  if (!s) return ''
  switch (s.kind) {
    case 'icon':
      return `icon:${s.name}`
    case 'logo':
    case 'mark':
    case 'cover':
      return `${s.kind}:${s.src}`
    case 'clock':
      return `clock:${s.timeZone}:${s.flag ?? ''}`
    case 'moon':
      return 'moon'
    case 'glyph':
      return `glyph:${s.color}:${s.path.length}`
  }
}
