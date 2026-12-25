import type { ReactNode } from 'react'
import { ViewTransition } from 'react'

import { EasterEggs } from '@/features/easter/components/EasterEggs'
import { IntroWalk } from '@/features/easter/components/IntroWalk'
import { getAvatarImage } from '@/features/home/avatar-image'
import { getSettings } from '@/features/settings/queries'
import { getReadingNow } from '@/features/shelf/queries'
import { Dock } from '@/features/shell/components/Dock'
import { Footer } from '@/features/shell/components/Footer'
import { PillNav } from '@/features/shell/components/PillNav'
import { Sky } from '@/features/shell/components/Sky'
import { buildFollowProfiles } from '@/features/shell/follow'
import { getScenePictures } from '@/features/shell/scenes'

/** The public shell (S0): sky, guide rails, nav, page, footer painting, dock. */
export default async function SiteLayout({ children }: { readonly children: ReactNode }) {
  const [settings, reading] = await Promise.all([getSettings(), getReadingNow()])
  const pictures = getScenePictures()
  const avatar = getAvatarImage()
  const follow = buildFollowProfiles(settings, { src: avatar.thumbSrc, srcSet: avatar.thumbSrcSet })

  return (
    <>
      <Sky pictures={pictures} />
      <div className="rails" aria-hidden="true" />
      <PillNav />
      <ViewTransition>
        <main id="main">{children}</main>
      </ViewTransition>
      <Footer settings={settings} pictures={pictures} reading={reading[0]?.title ?? null} />
      <Dock
        email={settings.email}
        github={settings.links.github}
        follow={follow}
        {...(settings.bookingUrl ? { bookingUrl: settings.bookingUrl } : {})}
      />
      <EasterEggs />
      <IntroWalk />
    </>
  )
}
