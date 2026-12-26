'use client'

import { useEffect, useRef, useState } from 'react'

import { GRAVITY_EVENT, isOwnedElsewhere, pushLetter } from '../keys'
import { markArrival } from '../session'
import { EGG_TOAST_EVENT, type EggToast, isEggToast } from '../toast'
import { LoneWalker } from './LoneWalker'

const TOAST_MS = 4200
/** The second line lands a beat after the first, like a punchline. */
const PUNCHLINE_MS = 1400
const AWAY_TITLE = "Your chai's getting cold."
const BACK_TITLE = "Welcome back. Chai's fine."
/** How long the welcome-back title stays before the page's own title returns. */
const BACK_MS = 2000
const SUDO: EggToast = {
  line: 'you are not in the sudoers file. This incident will be reported.',
  aside: "It won't. I don't track anyone."
}

let consoleGreeted = false

/** For whoever opens DevTools. Deliberate console output: this is the whole point. */
function greetConsole(): void {
  if (consoleGreeted) return
  consoleGreeted = true
  const big = 'font: 600 15px ui-monospace, monospace; color: #c4562b'
  const plain = 'font: 13px ui-monospace, monospace'
  console.log(
    '%cOf course you opened the console.%c\n\nThe response headers are more interesting. Open the Network tab, reload, and check the first request.\nFound a real bug? aryanvibhuti@gmail.com. I would rather hear it from you than read about it on X.',
    big,
    plain
  )
}

/**
 * The quiet extras, all in one place: the console note, `sudo` typed anywhere, `g` for gravity,
 * the visit clock for the cold chai, the tab title that misses you, the one toast every egg shares
 * (toast.ts), and the lone walker. Nothing is tracked or sent anywhere.
 */
export function EasterEggs() {
  const [toast, setToast] = useState<{
    id: number
    text: EggToast
    punchline: boolean
  } | null>(null)
  const buffer = useRef('')

  useEffect(() => {
    greetConsole()
    markArrival()
    let timers: number[] = []
    const showToast = (text: EggToast) => {
      timers.forEach((t) => window.clearTimeout(t))
      const id = Date.now()
      setToast({ id, text, punchline: false })
      timers = [
        window.setTimeout(() => setToast({ id, text, punchline: true }), PUNCHLINE_MS),
        window.setTimeout(() => setToast(null), TOAST_MS)
      ]
    }
    const onKey = (e: KeyboardEvent) => {
      if (isOwnedElsewhere(e)) return
      if (e.key === 'g') window.dispatchEvent(new Event(GRAVITY_EVENT))
      const next = pushLetter(buffer.current, e.key)
      buffer.current = next.buffer
      if (next.matched) showToast(SUDO)
    }
    const onEggToast = (e: Event) => {
      const detail = (e as CustomEvent<unknown>).detail
      if (isEggToast(detail)) showToast(detail)
    }
    // switch to another tab and this one says the chai is going cold
    let pageTitle = ''
    let backTimer = 0
    const onVisibility = () => {
      window.clearTimeout(backTimer)
      if (document.hidden) {
        if (document.title !== AWAY_TITLE && document.title !== BACK_TITLE)
          pageTitle = document.title
        document.title = AWAY_TITLE
      } else if (pageTitle) {
        document.title = BACK_TITLE
        backTimer = window.setTimeout(() => {
          if (document.title === BACK_TITLE) document.title = pageTitle
        }, BACK_MS)
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener(EGG_TOAST_EVENT, onEggToast)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(EGG_TOAST_EVENT, onEggToast)
      document.removeEventListener('visibilitychange', onVisibility)
      window.clearTimeout(backTimer)
      timers.forEach((t) => window.clearTimeout(t))
      if (pageTitle && (document.title === AWAY_TITLE || document.title === BACK_TITLE))
        document.title = pageTitle
    }
  }, [])

  return (
    <>
      <div className="egg-toast-region" role="status" aria-live="polite">
        {toast && (
          <p key={toast.id} className="egg-toast">
            <span>{toast.text.line}</span>
            {toast.punchline && toast.text.aside && (
              <span className="egg-toast-aside">{toast.text.aside}</span>
            )}
          </p>
        )}
      </div>
      <LoneWalker />
    </>
  )
}
