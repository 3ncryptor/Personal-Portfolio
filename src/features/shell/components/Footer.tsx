import Link from 'next/link'

import type { Settings } from '@/features/settings/schema'

import type { ScenePicture } from '../scenes'
import type { Phase } from '../sky'
import { CursorToggle } from './CursorToggle'
import { FooterScene } from './FooterScene'
import { Year } from './Year'

interface FooterProps {
  readonly settings: Settings
  readonly pictures: Record<Phase, ScenePicture>
  /** What is being read now, for the book in the walk painting. */
  readonly reading: string | null
}

/**
 * S0-F: the time-of-day painting full width, with things in it to hover; under it, one plain
 * strip (©, privacy, cursor) on a solid ground, so it is always readable.
 */
export function Footer({ settings, pictures, reading }: FooterProps) {
  return (
    <footer>
      <div className="foot">
        <FooterScene pictures={pictures} reading={reading} />
      </div>
      <div className="foot-strip">
        <p className="col">
          © <Year /> {settings.name} · <Link href="/privacy">Privacy</Link> · <CursorToggle />
        </p>
      </div>
    </footer>
  )
}
