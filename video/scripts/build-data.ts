/**
 * Collects the facts each reel shows from the site's content, so a video never says something the
 * project page does not: name, kind, tagline, stack and links from content/projects.ts; the problem,
 * key numbers and flow steps from content/projects/<slug>.md. Copies peek screenshots into public/.
 */
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

import type { ReelData, ReelDemo, ReelMetric, ReelStep } from '../src/types.ts'

const ROOT = path.resolve(import.meta.dirname, '..', '..')
// sharp is already a dev dependency of the site; borrow it to read screenshot sizes.
const sharp = createRequire(path.join(ROOT, 'package.json'))('sharp') as (file: string) => {
  metadata: () => Promise<{ width?: number; height?: number }>
}
const { projects } = (await import(path.join(ROOT, 'content', 'projects.ts'))) as {
  projects: {
    slug: string
    name: string
    kind: string
    tagline: string
    stack: string[]
    links: { live?: string; github?: string; npm?: string }
    peek?: { kind: 'site'; image: string; url: string } | { kind: 'terminal'; lines: string[] }
  }[]
}

function section(md: string, heading: string): string {
  const start = md.indexOf(`## ${heading}`)
  if (start < 0) return ''
  const rest = md.slice(start).split('\n').slice(1)
  const end = rest.findIndex((l) => /^(## |::chapter)/.test(l))
  return rest.slice(0, end < 0 ? undefined : end).join('\n')
}

function firstSentence(text: string): string {
  const para =
    text
      .split('\n\n')
      .map((p) => p.trim())
      .find((p) => p && !p.startsWith(':::')) ?? ''
  const plain = para
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
  const match = plain.match(/^.+?[.?!](?=\s|$)/)
  return (match?.[0] ?? plain).trim()
}

function metrics(md: string): ReelMetric[] {
  const block = md.match(/^:::metrics\n([\s\S]*?)\n:::$/m)?.[1] ?? ''
  return block
    .split('\n')
    .map((l) => l.match(/^- \*\*(.+?)\*\*\s*(.+)$/))
    .filter((m): m is RegExpMatchArray => m !== null)
    .map((m) => ({ value: m[1] ?? '', label: (m[2] ?? '').split(/[,:]\s/)[0]?.trim() ?? '' }))
    .slice(0, 4)
}

function steps(md: string): ReelStep[] {
  const block = md.match(/```diagram flow\n([\s\S]*?)```/)?.[1] ?? ''
  return [...block.matchAll(/\{ label: "([^"]+)"(?:, note: "([^"]+)")?(?:, tone: (\w+))? \}/g)]
    .map((m) => ({ label: m[1] ?? '', note: m[2] ?? null, ok: m[3] === 'ok' }))
    .slice(0, 5)
}

async function demo(peek: (typeof projects)[number]['peek']): Promise<ReelDemo> {
  if (!peek) return null
  if (peek.kind === 'terminal') return { kind: 'terminal', lines: peek.lines }
  const file = path.basename(peek.image)
  const source = path.join(ROOT, 'public', peek.image)
  if (!existsSync(source)) return null
  copyFileSync(source, path.join(import.meta.dirname, '..', 'public', file))
  const { width = 1, height = 1 } = await sharp(source).metadata()
  return { kind: 'site', image: file, url: peek.url, ratio: height / width }
}

const reels: ReelData[] = await Promise.all(
  projects.map(async (p) => {
    const file = path.join(ROOT, 'content', 'projects', `${p.slug}.md`)
    const md = existsSync(file) ? readFileSync(file, 'utf8') : ''
    const link = p.links.live ?? p.links.github ?? p.links.npm ?? null
    return {
      slug: p.slug,
      name: p.name,
      kind: p.kind,
      tagline: p.tagline,
      problem: firstSentence(section(md, 'The problem')),
      steps: steps(md),
      metrics: metrics(md),
      stack: p.stack,
      link: link?.replace(/^https?:\/\//, '').replace(/\/$/, '') ?? null,
      demo: await demo(p.peek)
    }
  })
)

writeFileSync(
  path.join(import.meta.dirname, '..', 'src', 'data.json'),
  `${JSON.stringify(reels, null, 2)}\n`
)
for (const r of reels) {
  console.log(
    `${r.slug}: ${r.steps.length} steps, ${r.metrics.length} numbers, demo ${r.demo?.kind ?? 'none'}`
  )
  if (!r.problem) console.warn(`  ! no problem sentence`)
}
