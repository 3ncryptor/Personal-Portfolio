/** How long someone has been on the site this visit, for the chai that goes cold. */

const KEY = 'arrived-at'
/** After this long, the kulhad stops steaming. */
export const CHAI_COLD_AFTER_MS = 15 * 60 * 1000

/** Remembers when this visit started (once per tab; survives navigation between pages). */
export function markArrival(): void {
  try {
    if (!sessionStorage.getItem(KEY)) sessionStorage.setItem(KEY, String(Date.now()))
  } catch {
    // storage can be blocked (private modes); the chai just stays hot
  }
}

/** Whether the visit has lasted long enough for the chai to go cold. */
export function chaiIsCold(now: number = Date.now()): boolean {
  try {
    const arrived = Number(sessionStorage.getItem(KEY))
    return arrived > 0 && now - arrived >= CHAI_COLD_AFTER_MS
  } catch {
    return false
  }
}
