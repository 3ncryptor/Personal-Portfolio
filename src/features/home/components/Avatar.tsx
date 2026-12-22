'use client'

import { useState } from 'react'

import type { AvatarImage } from '../avatar-image'

interface AvatarProps {
  readonly name: string
  readonly facts: readonly string[]
  readonly image?: AvatarImage
}

/**
 * Avatar with a small card (S1.1): the painted portrait as painted; the card shows it larger with
 * a few facts. Mouse: opens on hover. Touch and keyboard: press to toggle.
 */
export function Avatar({ name, facts, image }: AvatarProps) {
  const [open, setOpen] = useState(false)
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)

  return (
    <div className="avatar-wrap" data-open={open} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        className="avatar pressable"
        aria-expanded={open}
        aria-controls="avatar-card"
        aria-label={`About ${name}`}
        data-cursor="About me"
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={() => window.matchMedia('(hover: hover)').matches && setOpen(true)}
      >
        {image ? (
          <img
            src={image.thumbSrc}
            srcSet={image.thumbSrcSet}
            sizes="64px"
            alt=""
            width={64}
            height={64}
          />
        ) : (
          <span aria-hidden="true">{initials}</span>
        )}
      </button>
      <div id="avatar-card" className="avatar-card" role="note">
        {image && (
          <img
            className="avatar-card-art"
            src={image.cardSrc}
            srcSet={image.cardSrcSet}
            sizes="244px"
            alt={image.alt}
            width={244}
            height={244}
          />
        )}
        <p className="avatar-card-name">{name}</p>
        <ul>
          {facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
