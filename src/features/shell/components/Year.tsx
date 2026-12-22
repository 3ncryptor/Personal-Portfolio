'use client'

import { useEffect, useState } from 'react'

/** The current year, set after mount (Cache Components forbids reading the clock while prerendering). */
export function Year() {
  const [year, setYear] = useState<number | null>(null)
  useEffect(() => setYear(new Date().getFullYear()), [])
  return <span>{year ?? ''}</span>
}
