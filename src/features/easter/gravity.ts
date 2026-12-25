/**
 * Press `g`: the tools strip lets go. Each visible tool falls with real gravity, bounces on the
 * bottom of the screen until it settles, waits a beat, then glides back into the strip.
 * Writes transforms straight to the elements, one frame at a time; nothing re-renders.
 */

/** px per second squared, tuned by eye so a tool falls like it has some weight. */
const GRAVITY = 2600
/** How much of its speed a tool keeps after hitting the floor. */
const BOUNCE = 0.42
const SETTLED_SPEED = 60
const HOLD_MS = 1200
const RETURN_MS = 700
const FLOOR_GAP = 14

interface Body {
  el: HTMLElement
  x: number
  y: number
  vx: number
  vy: number
  spin: number
  angle: number
  floor: number
  resting: boolean
}

/** Drops the visible items of `strip`, then puts them back. Resolves when they are home. */
export function dropTools(strip: HTMLElement, items: readonly HTMLElement[]): Promise<void> {
  const view = strip.getBoundingClientRect()
  const bodies: Body[] = items
    .filter((el) => {
      const r = el.getBoundingClientRect()
      return r.right > view.left && r.left < view.right
    })
    .map((el) => ({
      el,
      x: 0,
      y: 0,
      vx: (Math.random() - 0.5) * 160,
      vy: -(120 + Math.random() * 220),
      spin: (Math.random() - 0.5) * 240,
      angle: 0,
      floor: window.innerHeight - el.getBoundingClientRect().bottom - FLOOR_GAP,
      resting: false
    }))
  bodies.forEach((b) => {
    b.el.style.transition = 'none'
    // only these fall; the strip's off-screen copies stay hidden (easter.css)
    b.el.setAttribute('data-fall', '')
  })

  return new Promise((resolve) => {
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000)
      last = now
      for (const b of bodies) {
        if (b.resting) continue
        b.vy += GRAVITY * dt
        b.x += b.vx * dt
        b.y += b.vy * dt
        b.angle += b.spin * dt
        if (b.y >= b.floor) {
          b.y = b.floor
          b.vy = -b.vy * BOUNCE
          b.vx *= 0.7
          b.spin *= 0.5
          if (Math.abs(b.vy) < SETTLED_SPEED) b.resting = true
        }
        b.el.style.transform = `translate(${b.x}px, ${b.y}px) rotate(${b.angle}deg)`
      }
      if (bodies.some((b) => !b.resting)) {
        requestAnimationFrame(step)
        return
      }
      window.setTimeout(() => {
        bodies.forEach((b) => {
          b.el.style.transition = `transform ${RETURN_MS}ms cubic-bezier(0.77, 0, 0.175, 1)`
          b.el.style.transform = ''
        })
        window.setTimeout(() => {
          bodies.forEach((b) => {
            b.el.style.transition = ''
            b.el.removeAttribute('data-fall')
          })
          resolve()
        }, RETURN_MS + 50)
      }, HOLD_MS)
    }
    requestAnimationFrame(step)
  })
}
