import type { ReactNode } from 'react'
import { ViewTransition } from 'react'

import { getSettings } from '@/features/settings/queries'
import { Dock } from '@/features/shell/components/Dock'
import { Footer } from '@/features/shell/components/Footer'
import { PillNav } from '@/features/shell/components/PillNav'
import { Sky } from '@/features/shell/components/Sky'
import { getScenePictures } from '@/features/shell/scenes'

/** The public shell (S0): sky, guide rails, nav, page, footer painting, dock. */
export default async function SiteLayout({ children }: { readonly children: ReactNode }) {
  const settings = await getSettings()
  const pictures = getScenePictures()

  return (
    <>
      <Sky pictures={pictures} />
      <div className="rails" aria-hidden="true" />
      <PillNav />
      <ViewTransition>
        <main id="main">{children}</main>
      </ViewTransition>
      <Footer settings={settings} pictures={pictures} />
      <Dock
        email={settings.email}
        {...(settings.bookingUrl ? { bookingUrl: settings.bookingUrl } : {})}
      />
    </>
  )
}
