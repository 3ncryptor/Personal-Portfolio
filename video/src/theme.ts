import { loadFont as loadMono } from '@remotion/google-fonts/IBMPlexMono'
import { loadFont as loadSans } from '@remotion/google-fonts/IBMPlexSans'

/** The site's light palette ("Fog & Kulhad", src/styles/tokens.css) and type, IBM Plex. */
export const C = {
  bg: '#f3f1ec',
  surface: '#faf9f6',
  text: '#1f1d1a',
  muted: '#6b6760',
  line: '#dedad2',
  accent: '#a34b28',
  fog: '#dde4ee',
  kulhad: '#f0dccb',
  ok: '#2e5b3f',
  okBg: '#e7efe6',
  term: '#15120f',
  termBar: '#1f1b17',
  termText: '#e8e1d6',
  termOk: '#9ccba9',
  termPrompt: '#d9774a'
} as const

export const SANS = loadSans('normal', {
  weights: ['400', '500', '600'],
  subsets: ['latin']
}).fontFamily
export const MONO = loadMono('normal', { weights: ['400', '500'], subsets: ['latin'] }).fontFamily

export const FPS = 30
export const WIDTH = 1280
export const HEIGHT = 720
