'use client'

import { type FormEvent, useRef, useState } from 'react'

const OBVIOUS_USERS = new Set(['admin', 'root', 'administrator', 'wpadmin', 'test'])
/** Classic injection shapes: quote tricks, comments, UNION, stacked queries, sleep probes. */
const SQLI =
  /('|")\s*(or|and)\s|'\s*--|\/\*|;\s*(drop|select|delete|insert|update)\b|\bunion\b.*\bselect\b|\bsleep\s*\(|'\s*=\s*'/i
const XSS = /<\s*script|on\w+\s*=|javascript:|<\s*img|<\s*svg/i
const TRAVERSAL = /\.\.\/|\.\.\\|etc\/passwd/i
/** How long the fake "you're in" lasts before the floor drops out. */
export const SQLI_BEAT_MS = 1300

export interface Reply {
  /** Shown first. */
  readonly text: string
  /** Shown a beat later, replacing `text` (the punchline). */
  readonly then?: string
}

/**
 * What the form says. Anyone poking at it gets a reply in kind (SQL injection, XSS, path
 * traversal); everyone else gets deadpan, then a hint about the next secret. Pure, so it is tested.
 */
export function replyFor(attempt: number, username: string, password = ''): Reply {
  const both = `${username} ${password}`
  if (/^\s*sudo\b/i.test(username) || /^\s*sudo\b/i.test(password))
    return { text: 'Close. Not in a box, though. Click anywhere on the page and just type sudo.' }
  if (SQLI.test(both))
    return {
      text: 'Welcome back, admin.',
      then: "No. There's no database behind this form, so there's nothing to inject into. Nice try, though."
    }
  if (XSS.test(both))
    return {
      text: 'Your script showed up as plain text. React escapes it for free. Rude of it, I know.'
    }
  if (TRAVERSAL.test(both))
    return {
      text: 'root:x:0:0:root:/root:/bin/bash',
      then: 'Kidding. No file system back here either.'
    }
  if (OBVIOUS_USERS.has(username.trim().toLowerCase()))
    return { text: `"${username.trim().slice(0, 24)}"? On a pen tester's site? Be serious.` }
  if (attempt === 1) return { text: 'Nice try. I read login forms for a living.' }
  if (attempt === 2) return { text: "Still no. This isn't WordPress, and it never was." }
  return {
    text: "You're persistent. I respect that. Here's a real one: click anywhere on the page, not in a box, and type sudo."
  }
}

/**
 * Looks like a login. The fields have no names and the form has no action, so even without
 * JavaScript nothing is submitted; with it, submitting only changes the reply. Nothing is stored
 * or sent, and whatever is typed is only ever shown back as text.
 */
export function FakeLogin() {
  const [attempt, setAttempt] = useState(0)
  const [reply, setReply] = useState<string | null>(null)
  const beat = useRef(0)

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const user = form.querySelector<HTMLInputElement>('#wp-user')
    const password = form.querySelector<HTMLInputElement>('#wp-pass')
    const next = attempt + 1
    const answer = replyFor(next, user?.value ?? '', password?.value ?? '')
    setAttempt(next)
    setReply(answer.text)
    window.clearTimeout(beat.current)
    if (answer.then) {
      const punchline = answer.then
      beat.current = window.setTimeout(() => setReply(punchline), SQLI_BEAT_MS)
    }
    if (password) password.value = ''
  }

  return (
    <form className="fake-login" onSubmit={onSubmit} autoComplete="off">
      <label htmlFor="wp-user">Username or email</label>
      <input id="wp-user" type="text" autoComplete="off" spellCheck={false} required />
      <label htmlFor="wp-pass">Password</label>
      <input id="wp-pass" type="password" autoComplete="off" required />
      <button type="submit" className="btn pressable">
        Log in
      </button>
      <p className="fake-login-reply" role="status" aria-live="polite">
        {reply}
      </p>
    </form>
  )
}
