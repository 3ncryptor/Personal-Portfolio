'use client'

import type { ReactNode } from 'react'
import { useRef } from 'react'

import type { KindleBook } from '../../kindle/types'
import { useKindle } from './context'

/** How long a press must last to open the book menu, as on the device. */
const LONG_PRESS_MS = 550

interface BookButtonProps {
  readonly book: KindleBook
  readonly className?: string
  readonly children: ReactNode
}

/** Tap opens the book; long-press (or right-click) opens its menu: Open, About this book… */
export function BookButton({ book, className = '', children }: BookButtonProps) {
  const { dispatch } = useKindle()
  const timer = useRef<number | undefined>(undefined)
  const longPressed = useRef(false)

  const menu = () => dispatch({ type: 'sheet', sheet: { kind: 'book-menu', slug: book.slug } })
  const cancel = () => window.clearTimeout(timer.current)

  return (
    <button
      type="button"
      className={`k-book ${className}`}
      aria-label={`${book.title} by ${book.author}`}
      aria-haspopup="menu"
      onPointerDown={() => {
        longPressed.current = false
        timer.current = window.setTimeout(() => {
          longPressed.current = true
          menu()
        }, LONG_PRESS_MS)
      }}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => {
        e.preventDefault()
        cancel()
        menu()
      }}
      onKeyDown={(e) => {
        // Shift+F10 / the Menu key: the keyboard way to a context menu.
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault()
          menu()
        }
      }}
      onClick={() => {
        if (longPressed.current) return
        dispatch({ type: 'go', screen: { kind: 'reader', slug: book.slug } })
      }}
    >
      {children}
    </button>
  )
}
