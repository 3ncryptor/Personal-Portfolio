'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Settle-in reveals (§7.3, D40): every `.reveal` element gets `data-in` the first time it comes into
 * view, and CSS plays a short blur-and-rise. Re-scans on route change.
 */
export function Reveal() {
  const pathname = usePathname()
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.setAttribute('data-in', '')
          observer.unobserve(e.target)
        }),
      { rootMargin: '0px 0px -8% 0px' }
    )
    document.querySelectorAll('.reveal:not([data-in])').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [pathname])
  return null
}
