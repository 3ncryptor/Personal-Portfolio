'use client'

import { useSyncExternalStore } from 'react'

/** A tiny Sonner-style toast store (buildPlan §7.3): one message at a time, transitions not keyframes. */
let message: string | null = null
let hideTimer: number | undefined
const listeners = new Set<() => void>()
const VISIBLE_MS = 1600

function emit() {
  listeners.forEach((l) => l())
}

export function toast(text: string): void {
  message = text
  emit()
  window.clearTimeout(hideTimer)
  hideTimer = window.setTimeout(() => {
    message = null
    emit()
  }, VISIBLE_MS)
}

export function useToast(): string | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => message,
    () => null
  )
}
