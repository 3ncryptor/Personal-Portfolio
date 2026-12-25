/** Typed words and keys that wake the easter eggs, read from anywhere on the page. */

/** Fired on window when someone presses `g`: the tools strip falls (ToolsMarquee). */
export const GRAVITY_EVENT = 'easter:gravity'

const WORD = 'sudo'

/** True when a key press belongs to a field, a modifier shortcut, or the Kindle, not to us. */
export function isOwnedElsewhere(e: KeyboardEvent): boolean {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return true
  const t = e.target
  if (!(t instanceof Element)) return false
  return Boolean(t.closest('input, textarea, select, [contenteditable="true"], [data-keys-own]'))
}

/**
 * Keeps the last few letters typed and reports when they spell `sudo`. Pure, so it can be tested:
 * returns the new buffer and whether the word was just completed.
 */
export function pushLetter(buffer: string, key: string): { buffer: string; matched: boolean } {
  if (key.length !== 1) return { buffer: '', matched: false }
  const next = (buffer + key.toLowerCase()).slice(-WORD.length)
  return next === WORD ? { buffer: '', matched: true } : { buffer: next, matched: false }
}

/** The 2 am line: only between 1 and 4 in the visitor's own time, with their real hour. */
export function lateNightLine(at: Date): string | null {
  const h = at.getHours()
  return h >= 1 && h < 4 ? `It's ${h} am. Same. Go to sleep.` : null
}
