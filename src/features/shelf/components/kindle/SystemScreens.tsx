'use client'

import type { Settings } from '../../kindle/state'
import { BATTERY, ScreenHeader, StatusBar } from './Chrome'
import { useKindle } from './context'
import { Cover } from './Cover'

/**
 * The lock screen. With "Show covers on lock screen" on (the default), the cover of the book
 * being read fills the screen, as on the device; otherwise a quiet sleep screen.
 */
export function LockScreen() {
  const { readingNow, state } = useKindle()
  if (state.settings.coversOnLock && readingNow) {
    return (
      <div className="k-lock">
        <Cover book={readingNow} eager className="k-lock-cover" />
      </div>
    )
  }
  return (
    <div className="k-lock k-lock-plain">
      <svg viewBox="0 0 120 90" aria-hidden="true" className="k-lock-art">
        <path
          d="M60 22c-12-8-30-9-46-6v58c16-3 34-2 46 6 12-8 30-9 46-6V16c-16-3-34-2-46 6z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path d="M60 22v58" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M22 30c10-1.5 20-.5 30 3M22 40c10-1.5 20-.5 30 3M22 50c10-1.5 20-.5 30 3M68 33c10-3.5 20-4.5 30-3M68 43c10-3.5 20-4.5 30-3M68 53c10-3.5 20-4.5 30-3"
          stroke="currentColor"
          strokeWidth="1"
          opacity=".6"
        />
      </svg>
    </div>
  )
}

function Row({
  label,
  hint,
  on,
  onToggle
}: {
  readonly label: string
  readonly hint?: string
  readonly on: boolean
  readonly onToggle: () => void
}) {
  return (
    <button type="button" role="switch" aria-checked={on} className="k-set-row" onClick={onToggle}>
      <span className="k-set-text">
        <span>{label}</span>
        {hint && <span className="k-small">{hint}</span>}
      </span>
      <span className="k-switch" aria-hidden="true" />
    </button>
  )
}

/** All Settings: the parts of the device's settings that mean something here. */
export function SettingsScreen() {
  const { state, dispatch, deviceName, books } = useKindle()
  const s = state.settings
  const set = (patch: Partial<Settings>) => dispatch({ type: 'settings', patch })
  return (
    <div className="k-page">
      <StatusBar />
      <ScreenHeader title="Settings" />
      <div className="k-settings">
        <section>
          <h3 className="k-set-head">Your Account</h3>
          <p className="k-set-value">{deviceName}</p>
        </section>
        <section>
          <h3 className="k-set-head">Wi-Fi &amp; Bluetooth</h3>
          <Row
            label="Airplane Mode"
            on={s.airplane}
            onToggle={() => set({ airplane: !s.airplane })}
          />
        </section>
        <section>
          <h3 className="k-set-head">Screen and Brightness</h3>
          <Row
            label="Show covers on lock screen"
            hint="The book you are reading appears when the device sleeps."
            on={s.coversOnLock}
            onToggle={() => set({ coversOnLock: !s.coversOnLock })}
          />
          <Row
            label="Page Refresh"
            hint="Refresh the screen on every page turn."
            on={s.pageRefresh}
            onToggle={() => set({ pageRefresh: !s.pageRefresh })}
          />
          <Row label="Dark Mode" on={s.dark} onToggle={() => set({ dark: !s.dark })} />
        </section>
        <section>
          <h3 className="k-set-head">Device Info</h3>
          <dl className="k-facts">
            <div>
              <dt>Battery</dt>
              <dd>{BATTERY}%</dd>
            </div>
            <div>
              <dt>Library</dt>
              <dd>{books.length} books</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  )
}
