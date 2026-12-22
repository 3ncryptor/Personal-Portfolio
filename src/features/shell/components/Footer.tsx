import type { Settings } from '@/features/settings/schema'

import type { ScenePicture } from '../scenes'
import type { Phase } from '../sky'
import { Clocks } from './Clocks'
import { CursorToggle } from './CursorToggle'
import { FooterScene } from './FooterScene'
import { Year } from './Year'

interface FooterProps {
  readonly settings: Settings
  readonly pictures: Record<Phase, ScenePicture>
}

/** S0-F: the time-of-day painting full width, with the closing lines over its sky. */
export function Footer({ settings, pictures }: FooterProps) {
  return (
    <footer className="foot">
      <FooterScene pictures={pictures} />
      <div className="col foot-text">
        <p>Thanks for stopping by.</p>
        <Clocks ownerTimeZone={settings.timeZone} />
        <p className="foot-muted foot-small">
          © <Year /> {settings.name} · <CursorToggle />
        </p>
      </div>
    </footer>
  )
}
