import type { Metadata } from 'next'

import { getSettings } from '@/features/settings/queries'

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'What this site collects (very little), what it stores in your browser, and why.',
  alternates: { canonical: '/privacy' }
}

/** Last time the facts below changed. Update it with them. */
const UPDATED = '22 December 2026'

/** S7 Privacy (buildPlan §3.1). Plain facts; keep in step with next.config.ts and the analytics setup. */
export default async function PrivacyPage() {
  const settings = await getSettings()
  return (
    <article className="col-read page" aria-labelledby="privacy-title">
      <p className="label">Privacy</p>
      <h1 id="privacy-title" className="page-title">
        What this site collects
      </h1>
      <div className="prose">
        <p className="lead">
          Very little. There are no cookies, no ads, no trackers from other companies, no accounts
          and no forms.
        </p>

        <h2>Page views</h2>
        <p>
          I use Vercel Web Analytics to see which pages people read. For each page view it records
          the page address, the site you came from, your country and region, your browser, your
          operating system and the kind of device. It does not set cookies. Vercel tells visits
          apart with a hash of the request that resets every day, so a visit cannot be linked to you
          or followed across days or other websites.
        </p>

        <h2>Stored in your browser</h2>
        <p>
          The site remembers two choices in your browser’s local storage: day or night mode, and
          whether you turned off the custom cursor. They stay on your device and are never sent
          anywhere. Clearing site data removes them.
        </p>

        <h2>Hosting</h2>
        <p>
          The site runs on Vercel. Like any web host, Vercel handles the requests your browser makes
          to load the pages. Fonts, images and videos are served from this site, not from other
          companies.
        </p>

        <h2>Links to other sites</h2>
        <p>
          Links to X, LinkedIn, GitHub and the booking page take you to those sites, and their own
          privacy policies apply there. Nothing about you is passed to them by this site.
        </p>

        <h2>Email</h2>
        <p>
          If you email me, I keep your message so I can reply. I do not share it or add you to any
          list.
        </p>

        <h2>Questions</h2>
        <p>
          Write to <a href={`mailto:${settings.email}`}>{settings.email}</a>.
        </p>

        <p className="muted">Last updated {UPDATED}.</p>
      </div>
    </article>
  )
}
