import type { Metadata } from 'next'

import { FakeLogin } from '@/features/easter/components/FakeLogin'

export const metadata: Metadata = {
  title: 'Log in',
  robots: { index: false, follow: false }
}

/**
 * The fake login, for whoever followed robots.txt here (and every scanner that tries /wp-admin).
 * It is not WordPress and it sends nothing anywhere. The real panel lives at /admin (buildPlan §10).
 */
export default function WpAdminPage() {
  return (
    <section className="col page" aria-labelledby="login-title">
      <p className="label">Admin</p>
      <h1 id="login-title" className="page-title">
        Log in
      </h1>
      <FakeLogin />
    </section>
  )
}
