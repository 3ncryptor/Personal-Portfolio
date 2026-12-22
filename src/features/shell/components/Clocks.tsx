'use client'

import { useEffect, useState } from 'react'

const TICK_MS = 30_000

function format(date: Date, timeZone?: string): string {
  return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone })
}

/** "Your time vs mine" (S0-F). Rendered on the client only: the server can't know the visitor's zone. */
export function Clocks({ ownerTimeZone }: { readonly ownerTimeZone: string }) {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const id = window.setInterval(() => setNow(new Date()), TICK_MS)
    return () => window.clearInterval(id)
  }, [])

  if (!now) return <p className="foot-muted">&nbsp;</p>
  return (
    <p className="foot-muted">
      Your time <time>{format(now)}</time> · mine <time>{format(now, ownerTimeZone)}</time> IST
    </p>
  )
}
