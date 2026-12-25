'use client'

import { useEffect, useState } from 'react'

import { useToast } from '../toast'

/** Keeps the last text while the toast slides out, so the exit doesn't flash empty. */
export function Toaster() {
  const message = useToast()
  const [text, setText] = useState('')
  useEffect(() => {
    if (message) setText(message)
  }, [message])

  return (
    <div className="toast" role="status" aria-live="polite" data-on={message !== null}>
      {text}
    </div>
  )
}
