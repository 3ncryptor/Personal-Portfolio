/**
 * Organisations with a mark the cursor can show (sticker.ts). Keyed by the name as written in
 * content, so experience entries and bio phrases pick it up without repeating paths.
 */
export const BRAND_STICKERS: Readonly<Record<string, string>> = {
  'BellCurve Studio': 'logo:/images/brand/bellcurve-studio.png',
  DevClub: 'mark:/images/brand/devclub.svg'
}
