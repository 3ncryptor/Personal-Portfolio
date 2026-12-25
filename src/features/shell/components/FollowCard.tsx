'use client'

/*
 * Follow link with a profile card on hover, adapted from DevClub UI's TwitterCard (MIT,
 * github.com/devclub-nstru/component_library): spring tilt, viewport clamp, tap-to-open on
 * touch, Escape and focus handling. Restyled in site tokens; static data, no API fetch.
 */
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import type { CSSProperties, MouseEvent, PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import type { FollowNetwork, FollowProfile } from '../follow'

const VIEWPORT_MARGIN = 16
const OPEN_DELAY_MS = 90
const CLOSE_DELAY_MS = 140
const TILT_DEG = 5
const TILT_SPRING = { stiffness: 260, damping: 22, mass: 0.6 }
const POPUP_FEATURES = 'width=550,height=420'

export function NetworkIcon({
  network,
  className = 'follow-net'
}: {
  readonly network: FollowNetwork
  readonly className?: string
}) {
  if (network === 'x') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
        <path
          fill="currentColor"
          d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
        />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"
      />
    </svg>
  )
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="follow-pin">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0ZM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
      />
    </svg>
  )
}

/** Opens X's follow dialog in a small window; falls back to a new tab if popups are blocked. */
function openFollowPopup(e: MouseEvent<HTMLAnchorElement>, url: string) {
  const popup = window.open(url, 'follow', POPUP_FEATURES)
  if (!popup) return
  popup.opener = null
  e.preventDefault()
}

interface FollowCardProps {
  readonly profile: FollowProfile
  /** Class for the trigger link, e.g. a dock button. Defaults to an inline text link. */
  readonly triggerClassName?: string
  /** Trigger content; defaults to the network's name. */
  readonly children?: ReactNode
}

export function FollowCard({
  profile,
  triggerClassName = 'follow-link',
  children
}: FollowCardProps) {
  const reduceMotion = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [shift, setShift] = useState(0)
  const wrap = useRef<HTMLSpanElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const touchTap = useRef(false)

  const tiltX = useMotionValue(0)
  const tiltY = useMotionValue(0)
  const springX = useSpring(tiltX, TILT_SPRING)
  const springY = useSpring(tiltY, TILT_SPRING)
  const rotateX = useTransform(springY, [-0.5, 0.5], [TILT_DEG, -TILT_DEG])
  const rotateY = useTransform(springX, [-0.5, 0.5], [-TILT_DEG, TILT_DEG])

  const schedule = useCallback((next: boolean) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(next), next ? OPEN_DELAY_MS : CLOSE_DELAY_MS)
  }, [])

  const close = useCallback(() => {
    window.clearTimeout(timer.current)
    setOpen(false)
    tiltX.set(0)
    tiltY.set(0)
  }, [tiltX, tiltY])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Keep the card inside the viewport: shift it sideways when the link sits near an edge.
  useLayoutEffect(() => {
    if (!open) return
    const measure = () => {
      const box = wrap.current?.getBoundingClientRect()
      const width = card.current?.offsetWidth
      if (!box || !width) return
      const natural = box.left + box.width / 2 - width / 2
      const max = window.innerWidth - VIEWPORT_MARGIN - width
      setShift(Math.max(VIEWPORT_MARGIN, Math.min(max, natural)) - natural)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [open])

  // A tap anywhere else closes a card opened by touch.
  useEffect(() => {
    if (!open) return
    const outside = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) close()
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open, close])

  const onCardMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduceMotion || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    tiltX.set((e.clientX - r.left) / r.width - 0.5)
    tiltY.set((e.clientY - r.top) / r.height - 0.5)
  }

  const cardId = `follow-${profile.network}`

  return (
    <span
      ref={wrap}
      className="follow"
      data-open={open}
      onPointerEnter={(e) => e.pointerType === 'mouse' && schedule(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && schedule(false)}
      onFocus={() => {
        window.clearTimeout(timer.current)
        setOpen(true)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) close()
      }}
    >
      <a
        href={profile.profileUrl}
        target="_blank"
        rel="noopener noreferrer me"
        className={triggerClassName}
        aria-label={`${profile.name} on ${profile.label}`}
        aria-describedby={cardId}
        data-cursor={`${profile.label} ↗`}
        onPointerDown={(e) => {
          touchTap.current = e.pointerType !== 'mouse' && !open
        }}
        onClick={(e) => {
          if (!touchTap.current) return
          touchTap.current = false
          e.preventDefault()
          setOpen(true)
        }}
      >
        {children ?? profile.label}
      </a>
      <span className="follow-pop" style={{ '--shift': `${shift}px` } as CSSProperties}>
        <motion.div
          ref={card}
          id={cardId}
          role="group"
          className="follow-card"
          inert={!open}
          onPointerMove={onCardMove}
          onPointerLeave={() => {
            tiltX.set(0)
            tiltY.set(0)
          }}
          style={reduceMotion ? undefined : { rotateX, rotateY, transformPerspective: 900 }}
        >
          <div className="follow-banner" aria-hidden="true" />
          <div className="follow-top">
            <img
              className="follow-avatar"
              src={profile.avatar.src}
              srcSet={profile.avatar.srcSet}
              sizes="56px"
              width={56}
              height={56}
              alt=""
              loading="lazy"
              decoding="async"
            />
            <NetworkIcon network={profile.network} />
          </div>
          <p className="follow-name">{profile.name}</p>
          <p className="follow-handle">{profile.handle}</p>
          <p className="follow-line">{profile.line}</p>
          <p className="follow-where">
            <PinIcon />
            {profile.location}
          </p>
          <a
            href={profile.actionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="follow-action pressable"
            data-cursor={profile.network === 'x' ? 'Follow on X' : 'Open LinkedIn'}
            onClick={
              profile.network === 'x' ? (e) => openFollowPopup(e, profile.actionUrl) : undefined
            }
          >
            {profile.actionLabel}
          </a>
        </motion.div>
      </span>
    </span>
  )
}
