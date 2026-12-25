/**
 * Renders every reel (or the slugs given as arguments) to public/videos/projects/<slug>.mp4, plus a
 * poster frame <slug>.jpg. H.264, no audio, 1280×720, so it plays inline everywhere.
 */
import { mkdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'

import { bundle } from '@remotion/bundler'
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer'

const HERE = path.resolve(import.meta.dirname, '..')
const OUT = path.resolve(HERE, '..', 'public', 'videos', 'projects')
/** The frame used as the poster: the title, fully drawn. */
const POSTER_FRAME = 60

const all = (
  JSON.parse(readFileSync(path.join(HERE, 'src', 'data.json'), 'utf8')) as { slug: string }[]
).map((r) => r.slug)
const wanted = process.argv.slice(2)
const unknown = wanted.filter((s) => !all.includes(s))
if (unknown.length > 0) throw new Error(`Unknown reel: ${unknown.join(', ')}`)
const slugs = wanted.length > 0 ? wanted : all

mkdirSync(OUT, { recursive: true })
const serveUrl = await bundle({ entryPoint: path.join(HERE, 'src', 'index.ts') })

for (const id of slugs) {
  const composition = await selectComposition({ serveUrl, id })
  const video = path.join(OUT, `${id}.mp4`)
  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    crf: 26,
    x264Preset: 'slow',
    pixelFormat: 'yuv420p',
    muted: true,
    imageFormat: 'jpeg',
    jpegQuality: 92,
    outputLocation: video
  })
  const poster = path.join(OUT, `${id}.jpg`)
  await renderStill({
    composition,
    serveUrl,
    frame: POSTER_FRAME,
    output: poster,
    imageFormat: 'jpeg',
    jpegQuality: 82
  })
  const kb = (f: string) => Math.round(statSync(f).size / 1024)
  console.log(
    `${id}: ${(composition.durationInFrames / composition.fps).toFixed(1)}s, ${kb(video)} KB video, ${kb(poster)} KB poster`
  )
}
