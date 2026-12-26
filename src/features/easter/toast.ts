/**
 * One toast for every egg. Anything on the page can raise it; EasterEggs.tsx shows it above the
 * dock, the aside a beat later like a punchline.
 */
export const EGG_TOAST_EVENT = 'egg:toast'

export interface EggToast {
  readonly line: string
  readonly aside?: string
}

export function raiseToast(toast: EggToast): void {
  window.dispatchEvent(new CustomEvent<EggToast>(EGG_TOAST_EVENT, { detail: toast }))
}

export function isEggToast(value: unknown): value is EggToast {
  if (typeof value !== 'object' || value === null) return false
  const { line, aside } = value as Record<string, unknown>
  return typeof line === 'string' && (aside === undefined || typeof aside === 'string')
}
