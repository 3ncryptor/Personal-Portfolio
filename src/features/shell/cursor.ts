/** Shared cursor preference (buildPlan §8.6): "Use system cursor" is remembered. */
export const CURSOR_STORAGE_KEY = 'cursor'
export const CURSOR_CHANGE_EVENT = 'cursorpreference'

export function systemCursorChosen(): boolean {
  try {
    return localStorage.getItem(CURSOR_STORAGE_KEY) === 'system'
  } catch {
    return false
  }
}
