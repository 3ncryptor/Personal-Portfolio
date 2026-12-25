import type { CSSProperties } from 'react'

import { NowLine } from '@/features/easter/components/NowLine'
import type { Settings } from '@/features/settings/schema'

import { getAvatarImage } from '../avatar-image'

import { Avatar } from './Avatar'
import { CopyEmailButton } from './CopyEmailButton'
import { RichText } from './RichText'
import type { ToolMark } from '../tool-marks'
import { ToolsMarquee } from './ToolsMarquee'

const order = (i: number) => ({ '--i': i }) as CSSProperties

/** S1.1 Intro: who I am in a few plain paragraphs, links, tools. Blocks settle in, 80 ms apart. */
export function Intro({
  settings,
  tools
}: {
  readonly settings: Settings
  readonly tools: readonly ToolMark[]
}) {
  return (
    <section className="col intro" id="intro" aria-labelledby="intro-title">
      <div className="reveal" style={order(0)}>
        <Avatar name={settings.name} facts={settings.facts} image={getAvatarImage()} />
      </div>
      <h1 id="intro-title" className="reveal" style={order(1)}>
        Hey, I&apos;m {settings.name}
      </h1>
      <p className="where reveal" style={order(1)}>
        {settings.headline} in{' '}
        <span
          className="where-place"
          data-cursor={settings.location.split(',')[0]}
          data-cursor-sticker={`clock:${settings.timeZone}:IN`}
        >
          {settings.location}
        </span>
      </p>
      {settings.bio.map((paragraph, i) => (
        <p key={i} className="reveal" style={order(2 + i)}>
          <RichText segments={paragraph} />
        </p>
      ))}
      <p className="now reveal" style={order(2 + settings.bio.length)}>
        <NowLine text={settings.now} />
      </p>
      <p className="intro-links reveal" style={order(3 + settings.bio.length)}>
        <a
          href={settings.links.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="LinkedIn ↗"
        >
          LinkedIn
        </a>
        <span aria-hidden="true">·</span>
        <a
          href={settings.links.github}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="GitHub ↗"
        >
          GitHub
        </a>
        <span aria-hidden="true">·</span>
        <a href={settings.links.x} target="_blank" rel="noopener noreferrer" data-cursor="X ↗">
          X
        </a>
        <span aria-hidden="true">·</span>
        <CopyEmailButton email={settings.email} className="link-button" />
      </p>
      <div className="reveal" style={order(4 + settings.bio.length)}>
        <ToolsMarquee tools={tools} />
      </div>
    </section>
  )
}
