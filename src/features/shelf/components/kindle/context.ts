'use client'

import type { ActionDispatch, RefObject } from 'react'
import { createContext, use } from 'react'

import type { Action, KindleState } from '../../kindle/state'
import type { Collection, KindleBook } from '../../kindle/types'

export interface KindleContextValue {
  readonly state: KindleState
  readonly dispatch: ActionDispatch<[action: Action]>
  readonly books: readonly KindleBook[]
  readonly bySlug: ReadonlyMap<string, KindleBook>
  readonly collections: readonly Collection[]
  /** The device's name, as on a real Kindle ("Aryan's Kindle"). */
  readonly deviceName: string
  /** The book being read, for Home and the lock screen. */
  readonly readingNow: KindleBook | undefined
  /** The current screen's page turner, for ← → and the device's page keys. */
  readonly turnRef: RefObject<((by: 1 | -1) => void) | null>
}

export const KindleContext = createContext<KindleContextValue | null>(null)

export function useKindle(): KindleContextValue {
  const value = use(KindleContext)
  if (!value) throw new Error('useKindle must be used inside <Kindle>')
  return value
}
