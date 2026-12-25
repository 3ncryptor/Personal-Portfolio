import { siApple, siKubernetes, siPlaystation } from 'simple-icons'

import type { Phase } from './sky'

/**
 * Things in the footer paintings the cursor can name (buildPlan §8.8). Boxes are percentages of
 * the painting itself (2496×1664), so they hold at every width. The desk paintings (dusk, night)
 * share one layout and the walk paintings (dawn, day, golden) another.
 */
export interface Hotspot {
  readonly label: string
  /** left, top, width, height in % of the painting */
  readonly box: readonly [number, number, number, number]
  readonly sticker?: string
  /** A brand mark for the cursor (Simple Icons): the Macs, the PS5, the home lab. */
  readonly glyph?: { readonly path: string; readonly hex: string }
  /** Opens a page (the bookshelf opens /shelf). */
  readonly href?: string
  /** Only in these phases (the moon is only in the night window). */
  readonly phases?: readonly Phase[]
}

const span = (x1: number, y1: number, x2: number, y2: number) => [x1, y1, x2 - x1, y2 - y1] as const

export const DESK_HOTSPOTS: readonly Hotspot[] = [
  { label: "Open the shelf: every book I've read", box: span(4, 13.5, 18.7, 50), href: '/shelf' },
  { label: "The maths problem that's been winning since Tuesday", box: span(28, 24, 45.7, 43) },
  { label: "How it breaks, drawn before it's built", box: span(47.8, 24, 62.6, 31.4) },
  {
    label: 'Four screens: code, logs, docs, and the diagram that explains the logs',
    box: span(33.3, 31.5, 66.2, 53.5)
  },
  {
    label: 'A MacBook to carry, a Mac mini that stays on',
    box: span(47.6, 54.4, 57.8, 59.5),
    glyph: siApple
  },
  {
    label: 'Black coffee at the desk. Chai is for the hills.',
    box: span(59.7, 56.5, 62.8, 61.8),
    sticker: 'icon:coffee'
  },
  {
    label: 'Phone, mostly for checking whether production is still up',
    box: span(63.4, 56.5, 65.5, 61.8)
  },
  { label: 'Drawing tablet: diagrams start as sketches here', box: span(65.8, 55, 73.1, 62) },
  {
    label: 'Stream Deck: one press for the commands I run all day',
    box: span(31.4, 56, 37.9, 61.3)
  },
  {
    label: 'Where most of the hours go, and most of the 2 am fixes',
    box: span(38.3, 54, 54.7, 87.7)
  },
  { label: '3D printer, for parts and brackets', box: span(66.4, 29.7, 72.8, 42.3) },
  {
    label: 'Printer, for the papers worth reading with a pen in hand',
    box: span(67, 43.4, 72.8, 49.4)
  },
  {
    label: 'Home lab switch: Kubernetes gets tried here first',
    box: span(67, 49.6, 72.4, 54.4),
    glyph: siKubernetes
  },
  {
    label: 'PS5, for the breaks between builds',
    box: span(74.3, 50.3, 79.3, 65.9),
    glyph: siPlaystation
  },
  { label: 'Second screen: dashboards and docs', box: span(79.3, 46.3, 90.4, 66) },
  { label: 'Two controllers, so a friend can play too', box: span(75.8, 67.6, 85.4, 78.5) },
  {
    label: 'Racing wheel, for when the build takes longer than a lap',
    box: span(67.4, 68.7, 76.6, 82.5)
  },
  {
    label: 'Headphones on: Nusrat Fateh Ali Khan, or deep work. Usually both.',
    box: span(90.4, 64.1, 96.1, 79.1)
  },
  { label: 'Oscilloscope: what a circuit really does', box: span(15.6, 58.4, 22.1, 65.9) },
  { label: 'Microscope, for the tiny solder joints', box: span(9.9, 59.5, 15.3, 70.5) },
  { label: "Breadboard: circuits before they're soldered", box: span(18.7, 67.6, 24.5, 72.8) },
  { label: 'Bench power supply for the electronics', box: span(4.1, 69.3, 8.7, 78.5) },
  {
    label: 'The bed. Too close to the desk, which is the problem.',
    box: span(18.7, 43, 33.3, 57.8)
  },
  { label: 'Moon', box: span(84.2, 17.6, 87.3, 22.2), sticker: 'moon', phases: ['night'] }
]

/** The walk painting; the book is whatever is being read now (filled in by the footer). */
export const WALK_HOTSPOTS: readonly Hotspot[] = [
  // the bench first, so the figure sitting on it wins where they overlap
  {
    label: "A backless bench above the valley. Best office I've had.",
    box: span(10.4, 69.7, 55.2, 88)
  },
  { label: "That's me. No screens, no Slack, no on-call.", box: span(25, 44.5, 38.6, 80) },
  {
    label: 'Kulhad chai. It tastes better from clay.',
    box: span(40.2, 70.5, 43.4, 76.2),
    sticker: 'icon:chai'
  },
  { label: 'BOOK', box: span(43.7, 72.3, 49.6, 78) },
  { label: 'Snow on the Himalayas. Uptime: geological.', box: span(47, 34, 80, 42) },
  { label: 'Winter fog over the valley. My favourite weather.', box: span(57, 43, 97, 58) }
]

export const isDeskPhase = (phase: Phase) => phase === 'dusk' || phase === 'night'
