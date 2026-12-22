import 'server-only'

import { getImageProps, type StaticImageData } from 'next/image'

import deskDusk from '../../../assets/scenes/desk-dusk.webp'
import deskDuskMobile from '../../../assets/scenes/desk-dusk-mobile.webp'
import deskNight from '../../../assets/scenes/desk-night.webp'
import deskNightMobile from '../../../assets/scenes/desk-night-mobile.webp'
import error404 from '../../../assets/scenes/error-404.webp'
import error404Mobile from '../../../assets/scenes/error-404-mobile.webp'
import walkDawn from '../../../assets/scenes/walk-dawn.webp'
import walkDawnMobile from '../../../assets/scenes/walk-dawn-mobile.webp'
import walkDay from '../../../assets/scenes/walk-day.webp'
import walkDayMobile from '../../../assets/scenes/walk-day-mobile.webp'
import walkGolden from '../../../assets/scenes/walk-golden.webp'
import walkGoldenMobile from '../../../assets/scenes/walk-golden-mobile.webp'

import type { Phase } from './sky'

/** One painting as a responsive <picture>: desktop 3:2, phone 4:5 at ≤ 640 px (buildPlan §8.8). */
export interface ScenePicture {
  desktopSrcSet: string
  phoneSrcSet: string
  src: string
  width: number
  height: number
  alt: string
}

const WALK_ALT =
  'Watercolour: Aryan from behind on a backless bench above a foggy Himalayan valley, a kulhad of chai and a book beside him'
const DESK_ALT =
  "Watercolour: Aryan's desk from behind, four monitors, a mug of black coffee, the window on the right"

const SOURCES: Record<Phase, { desktop: StaticImageData; phone: StaticImageData; alt: string }> = {
  dawn: { desktop: walkDawn, phone: walkDawnMobile, alt: WALK_ALT },
  day: { desktop: walkDay, phone: walkDayMobile, alt: WALK_ALT },
  golden: { desktop: walkGolden, phone: walkGoldenMobile, alt: WALK_ALT },
  dusk: { desktop: deskDusk, phone: deskDuskMobile, alt: DESK_ALT },
  night: { desktop: deskNight, phone: deskNightMobile, alt: DESK_ALT }
}

function toPicture(desktop: StaticImageData, phone: StaticImageData, alt: string): ScenePicture {
  const common = { alt, sizes: '100vw', quality: 75 }
  const { props: desk } = getImageProps({ ...common, src: desktop })
  const { props: mobile } = getImageProps({ ...common, src: phone })
  return {
    desktopSrcSet: desk.srcSet ?? desk.src,
    phoneSrcSet: mobile.srcSet ?? mobile.src,
    src: desk.src,
    width: desktop.width,
    height: desktop.height,
    alt
  }
}

/** Optimised sources for all five footer scenes; the client shows only the current one. */
export function getScenePictures(): Record<Phase, ScenePicture> {
  const entries = Object.entries(SOURCES).map(([phase, s]) => [
    phase,
    toPicture(s.desktop, s.phone, s.alt)
  ])
  return Object.fromEntries(entries) as Record<Phase, ScenePicture>
}

export function getNotFoundPicture(): ScenePicture {
  return toPicture(
    error404,
    error404Mobile,
    'Watercolour: an empty backless bench above a foggy valley, a kulhad of chai and a closed book left on it'
  )
}
