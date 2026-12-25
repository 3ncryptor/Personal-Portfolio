import { moonPhase } from '../moon'
import type { Flag, Sticker } from '../sticker'

/** Brand colours this dark read as black: draw them in the text colour so they show at night. */
function isDark(hex: string): boolean {
  const n = Number.parseInt(hex.slice(1), 16)
  const lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255
  return lum < 0.2
}

function Steam({ x }: { readonly x: readonly number[] }) {
  return (
    <g className="stk-steam" fill="none" stroke="#9a948c" strokeWidth="1.9" strokeLinecap="round">
      {x.map((cx) => (
        <path key={cx} d={`M${cx} 14c-2-2 2-4 0-6`} />
      ))}
    </g>
  )
}

function Chai() {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40">
      <Steam x={[15, 20, 25]} />
      {/* the kulhad: unglazed clay, wider at the rim, chai at the top */}
      <path d="M9 17h22l-3 15a3 3 0 0 1-3 2.5H15a3 3 0 0 1-3-2.5Z" fill="#b8643a" />
      <ellipse cx="20" cy="17" rx="11" ry="2.6" fill="#8e4a28" />
      <ellipse cx="20" cy="17.3" rx="9" ry="1.7" fill="#c98b52" />
      <path
        d="M12.5 21h15"
        stroke="#d98a5c"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  )
}

/** Black coffee, steaming properly: three long wisps that rise, sway and fade out of step. */
function Coffee() {
  return (
    <svg viewBox="0 0 40 48" width="40" height="48">
      <g
        className="stk-coffee-steam"
        fill="none"
        stroke="#a8a29a"
        strokeWidth="2.2"
        strokeLinecap="round"
      >
        <path d="M15 22c-3-3 3-6 0-9s3-6 0-9" />
        <path d="M20.5 21c-3-3 3-6 0-9s3-6 0-9" />
        <path d="M26 22c-3-3 3-6 0-9s3-6 0-9" />
      </g>
      <path d="M10 25h20v11a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6Z" fill="#26211d" />
      <path d="M30 28h2.5a3.5 3.5 0 0 1 0 7H30" fill="none" stroke="#26211d" strokeWidth="2.4" />
      <ellipse cx="20" cy="25" rx="10" ry="2.2" fill="#3b2a1e" />
    </svg>
  )
}

function Mountain() {
  return (
    <svg
      viewBox="0 0 40 40"
      width="40"
      height="40"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle className="stk-sun" cx="29" cy="11" r="3.2" fill="#e9a23b" />
      <path d="M4 33 15 15l6 9 4-5 11 14Z" fill="#7c8a9e" />
      <path d="m15 15-3.2 5.2 2.2-1 1.6 1.4 1.8-2.4Z" fill="#eef1f5" />
      {/* the path up the hill draws itself */}
      <path
        className="stk-draw"
        d="M9 33c3-3 7-2 9-5s4-3 6-2"
        stroke="#f3efe7"
        strokeWidth="1.6"
        pathLength="1"
      />
    </svg>
  )
}

/** India's flag, waving: the cloth is cut into strips that each ride the same wave a little later. */
function FlagIN() {
  const strips = 8
  return (
    <svg viewBox="0 0 48 34" width="44" height="31" className="stk-flag">
      <defs>
        <clipPath id="stk-flag-cloth">
          <rect x="0" y="0" width="48" height="34" rx="2.5" />
        </clipPath>
      </defs>
      <g clipPath="url(#stk-flag-cloth)">
        {Array.from({ length: strips }, (_, i) => {
          const w = 48 / strips
          return (
            <g key={i} className="stk-flag-strip" style={{ animationDelay: `${i * -0.11}s` }}>
              <svg x={i * w} y="0" width={w + 0.4} height="34" viewBox={`${i * w} 0 ${w + 0.4} 34`}>
                <rect x="0" y="0" width="48" height="11.33" fill="#FF9933" />
                <rect x="0" y="11.33" width="48" height="11.34" fill="#ffffff" />
                <rect x="0" y="22.67" width="48" height="11.33" fill="#138808" />
                {/* the Ashoka Chakra: navy wheel with 24 spokes */}
                <circle cx="24" cy="17" r="4.6" fill="none" stroke="#000080" strokeWidth="0.8" />
                {Array.from({ length: 24 }, (_, s) => (
                  <line
                    key={s}
                    x1="24"
                    y1="17"
                    x2="24"
                    y2="12.6"
                    stroke="#000080"
                    strokeWidth="0.35"
                    transform={`rotate(${s * 15} 24 17)`}
                  />
                ))}
                <circle cx="24" cy="17" r="0.9" fill="#000080" />
              </svg>
            </g>
          )
        })}
      </g>
    </svg>
  )
}

function FlagFor({ flag }: { readonly flag: Flag }) {
  return flag === 'IN' ? <FlagIN /> : null
}

function Clock({ timeZone, now }: { readonly timeZone: string; readonly now: Date | null }) {
  if (!now) return null
  const parts = new Intl.DateTimeFormat('en-GB', {
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
    timeZone
  }).formatToParts(now)
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0)
  const h = get('hour') % 12
  const m = get('minute')
  const sec = get('second')
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" fill="none" strokeLinecap="round">
      <circle cx="20" cy="20" r="15" stroke="currentColor" strokeWidth="2" />
      {[0, 90, 180, 270].map((a) => (
        <line
          key={a}
          x1="20"
          y1="7.5"
          x2="20"
          y2="10"
          stroke="var(--muted)"
          strokeWidth="1.6"
          transform={`rotate(${a} 20 20)`}
        />
      ))}
      <line
        x1="20"
        y1="20"
        x2="20"
        y2="12"
        stroke="var(--text)"
        strokeWidth="2.4"
        transform={`rotate(${h * 30 + m / 2} 20 20)`}
      />
      <line
        x1="20"
        y1="20"
        x2="20"
        y2="9"
        stroke="var(--text)"
        strokeWidth="1.8"
        transform={`rotate(${m * 6} 20 20)`}
      />
      <line
        x1="20"
        y1="22"
        x2="20"
        y2="8"
        stroke="currentColor"
        strokeWidth="1"
        transform={`rotate(${sec * 6} 20 20)`}
      />
      <circle cx="20" cy="20" r="1.6" fill="currentColor" />
    </svg>
  )
}

/** Tonight's moon in its real phase: the lit part is the disc minus a shifted shadow. */
export function Moon({ now, size = 40 }: { readonly now: Date | null; readonly size?: number }) {
  if (!now) return null
  const { lit, waxing } = moonPhase(now)
  // the terminator is an ellipse whose width runs from -r (new) to +r (full)
  const r = 14
  const k = (lit * 2 - 1) * r
  const sweepOuter = waxing ? 1 : 0
  const sweepInner = k > 0 === waxing ? 1 : 0
  const d = `M20 6 A${r} ${r} 0 0 ${sweepOuter} 20 34 A${Math.abs(k)} ${r} 0 0 ${sweepInner} 20 6Z`
  return (
    <svg viewBox="0 0 40 40" width={size} height={size}>
      <circle cx="20" cy="20" r={r} fill="#2a2f3c" />
      <path d={d} fill="#f1ecdc" className="stk-moonlit" />
    </svg>
  )
}

/**
 * What rides with the cursor tag over some things (sticker.ts says which). Decorative and only
 * shown while hovering; motion is transform, opacity and stroke-dashoffset, and stops with reduced
 * motion.
 */
export function CursorSticker({
  sticker,
  now
}: {
  readonly sticker: Sticker
  readonly now: Date | null
}) {
  switch (sticker.kind) {
    case 'icon':
      if (sticker.name === 'chai') return <Chai />
      if (sticker.name === 'coffee') return <Coffee />
      return <Mountain />
    case 'clock':
      return (
        <span className="stk-row">
          {sticker.flag && <FlagFor flag={sticker.flag} />}
          <Clock timeZone={sticker.timeZone} now={now} />
        </span>
      )
    case 'moon':
      return <Moon now={now} />
    case 'logo':
      return <img src={sticker.src} alt="" className="stk-logo" width={360} height={127} />
    case 'mark':
      return <img src={sticker.src} alt="" className="stk-mark" width={40} height={40} />
    case 'cover':
      return <img src={sticker.src} alt="" className="stk-cover" />
    case 'glyph':
      return (
        <svg
          viewBox="0 0 24 24"
          width="30"
          height="30"
          className="stk-glyph"
          fill={isDark(sticker.color) ? 'var(--text)' : sticker.color}
        >
          <path d={sticker.path} />
        </svg>
      )
  }
}
