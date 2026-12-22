/** Kindle-style line icons: 24-unit grid, 1.8 stroke, square caps, drawn for this site. */
import type { ReactNode } from 'react'

function Icon({
  children,
  filled = false
}: {
  readonly children: ReactNode
  readonly filled?: boolean
}) {
  return (
    <svg
      className="k-icon"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export const HomeIcon = () => (
  <Icon>
    <path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z" />
  </Icon>
)
export const LibraryIcon = () => (
  <Icon>
    <path d="M4 4h4v16H4zM10 4h4v16h-4zM15.5 4.6l3.8-1 3.6 15.4-3.8 1z" />
  </Icon>
)
export const SearchIcon = () => (
  <Icon>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m15.5 15.5 5 5" />
  </Icon>
)
export const ChevronDown = () => (
  <Icon>
    <path d="m6 9 6 6 6-6" />
  </Icon>
)
export const ChevronUp = () => (
  <Icon>
    <path d="m6 15 6-6 6 6" />
  </Icon>
)
export const ChevronRight = () => (
  <Icon>
    <path d="m9 6 6 6-6 6" />
  </Icon>
)
export const ChevronLeft = () => (
  <Icon>
    <path d="m15 6-6 6 6 6" />
  </Icon>
)
export const BackIcon = () => (
  <Icon>
    <path d="M20 12H5M11 5l-7 7 7 7" />
  </Icon>
)
export const MoreIcon = () => (
  <Icon filled>
    <circle cx="12" cy="5" r="1.8" />
    <circle cx="12" cy="12" r="1.8" />
    <circle cx="12" cy="19" r="1.8" />
  </Icon>
)
export const AaIcon = () => (
  <svg className="k-icon k-icon-aa" viewBox="0 0 28 24" aria-hidden="true">
    <text x="0" y="19" fontSize="19" fontFamily="Georgia, serif" fill="currentColor">
      A
    </text>
    <text x="13" y="19" fontSize="14" fontFamily="Georgia, serif" fill="currentColor">
      a
    </text>
  </svg>
)
export const GoToIcon = () => (
  <Icon>
    <path d="M4 6h16M4 12h10M4 18h13" />
  </Icon>
)
export const BookmarkIcon = ({ on = false }: { readonly on?: boolean }) => (
  <Icon filled={on}>
    <path d="M6 3h12v18l-6-4.5L6 21z" />
  </Icon>
)
export const AirplaneIcon = () => (
  <Icon>
    <path d="M10.5 3.5c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5V9l8 5v2l-8-2.5V19l2.5 2v1.5L12 21.5l-4 1V21l2.5-2v-5.5L2.5 16v-2l8-5z" />
  </Icon>
)
export const MoonIcon = () => (
  <Icon>
    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
  </Icon>
)
export const SyncIcon = () => (
  <Icon>
    <path d="M20 11a8 8 0 0 0-14.4-4.8L4 8M4 4v4h4M4 13a8 8 0 0 0 14.4 4.8L20 16M20 20v-4h-4" />
  </Icon>
)
export const GearIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
  </Icon>
)
export const SunSmall = () => (
  <Icon>
    <circle cx="12" cy="12" r="3.5" />
    <path d="M12 4v2M12 18v2M4 12h2M18 12h2" />
  </Icon>
)
export const SunLarge = () => (
  <Icon>
    <circle cx="12" cy="12" r="4.5" />
    <path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" />
  </Icon>
)
export const GridIcon = () => (
  <Icon>
    <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />
  </Icon>
)
export const ListIcon = () => (
  <Icon>
    <path d="M4 5h3v3H4zM10 6.5h10M4 10.5h3v3H4zM10 12h10M4 16h3v3H4zM10 17.5h10" />
  </Icon>
)
export const CloseIcon = () => (
  <Icon>
    <path d="M6 6l12 12M18 6 6 18" />
  </Icon>
)
export const CheckIcon = () => (
  <Icon>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Icon>
)
export const FilterIcon = () => (
  <Icon>
    <path d="M3 5h18l-7 8.5V20l-4-2v-4.5z" />
  </Icon>
)

/** Wi-Fi in status bar style: three arcs and a dot. */
export const WifiIcon = () => (
  <svg className="k-icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path d="M12 18.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6zm-4.9-3.2a7 7 0 0 1 9.8 0l-1.6 1.7a4.7 4.7 0 0 0-6.6 0zM3.6 11.8a12 12 0 0 1 16.8 0l-1.7 1.7a9.6 9.6 0 0 0-13.4 0zM.2 8.3a16.8 16.8 0 0 1 23.6 0l-1.7 1.7a14.4 14.4 0 0 0-20.2 0z" />
  </svg>
)

export function BatteryIcon({ level }: { readonly level: number }) {
  const width = Math.round((Math.max(0, Math.min(100, level)) / 100) * 15)
  return (
    <svg className="k-icon k-icon-battery" viewBox="0 0 26 14" aria-hidden="true">
      <rect
        x="0.9"
        y="0.9"
        width="21"
        height="12.2"
        rx="2.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <rect x="23.2" y="4.3" width="2" height="5.4" rx="1" fill="currentColor" />
      <rect x="3.5" y="3.5" width={width} height="7" rx="0.8" fill="currentColor" />
    </svg>
  )
}
