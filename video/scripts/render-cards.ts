/**
 * Renders the selected-work posters: a 2400×1500 cover (WebP) per project to
 * public/images/projects/<slug>-cover.webp, and a muted 1280×800 clip to
 * public/videos/projects/<slug>-card.mp4. Pass slugs to render only those.
 */
import { mkdirSync, rmSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

import { bundle } from '@remotion/bundler'
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer'

const HERE = path.resolve(import.meta.dirname, '..')
const ROOT = path.resolve(HERE, '..')
const sharp = createRequire(path.join(ROOT, 'package.json'))('sharp') as (input: string) => {
  webp: (o: { quality: number }) => { toFile: (f: string) => Promise<unknown> }
}

const SLUGS = [
  'devstack',
  'kestrel',
  'rishihood-website',
  'rishi-pariksha',
  'algoledger',
  'blackbox',
  'mailsender',
  'india-aqi-forecasting'
]
/** Posters with footage to play in their screen. */
const WITH_CLIP = new Set(['devstack', 'kestrel', 'rishihood-website'])
const wanted = process.argv.slice(2)
const unknown = wanted.filter((s) => !SLUGS.includes(s))
if (unknown.length > 0) throw new Error(`Unknown card: ${unknown.join(', ')}`)
const slugs = wanted.length > 0 ? wanted : SLUGS

const IMAGES = path.join(ROOT, 'public', 'images', 'projects')
const VIDEOS = path.join(ROOT, 'public', 'videos', 'projects')
mkdirSync(IMAGES, { recursive: true })
mkdirSync(VIDEOS, { recursive: true })
mkdirSync(path.join(HERE, 'out'), { recursive: true })

const serveUrl = await bundle({ entryPoint: path.join(HERE, 'src', 'index.ts') })
const kb = (f: string) => Math.round(statSync(f).size / 1024)

for (const slug of slugs) {
  const still = await selectComposition({ serveUrl, id: `cover-${slug}` })
  const png = path.join(HERE, 'out', `cover-${slug}.png`)
  await renderStill({ composition: still, serveUrl, output: png, scale: 1.5 })
  const cover = path.join(IMAGES, `${slug}-cover.webp`)
  await sharp(png).webp({ quality: 82 }).toFile(cover)
  rmSync(png)

  if (!WITH_CLIP.has(slug)) {
    console.log(`${slug}: cover ${kb(cover)} KB, no clip yet`)
    continue
  }
  const clip = await selectComposition({ serveUrl, id: `clip-${slug}` })
  const video = path.join(VIDEOS, `${slug}-card.mp4`)
  await renderMedia({
    composition: clip,
    serveUrl,
    codec: 'h264',
    crf: 25,
    x264Preset: 'slow',
    pixelFormat: 'yuv420p',
    muted: true,
    scale: 0.8,
    imageFormat: 'jpeg',
    jpegQuality: 92,
    outputLocation: video
  })
  console.log(
    `${slug}: cover ${kb(cover)} KB, clip ${(clip.durationInFrames / clip.fps).toFixed(1)}s ${kb(video)} KB`
  )
}
