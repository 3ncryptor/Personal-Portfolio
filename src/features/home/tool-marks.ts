import 'server-only'

import {
  siClaude,
  siDocker,
  siExpress,
  siGnubash,
  siLinux,
  siMongodb,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPython,
  siTypescript
} from 'simple-icons'

/** One tool in the marquee, with what the cursor shows over it. */
export interface ToolMark {
  readonly name: string
  readonly label: string
  readonly path?: string | undefined
  readonly color?: string | undefined
}

/** Logos from Simple Icons (CC0), by tool name as written in content/settings.ts. */
const MARKS: Record<string, { path: string; hex: string }> = {
  typescript: siTypescript,
  'node.js': siNodedotjs,
  'next.js': siNextdotjs,
  python: siPython,
  express: siExpress,
  postgresql: siPostgresql,
  mongodb: siMongodb,
  docker: siDocker,
  linux: siLinux,
  bash: siGnubash,
  'claude code': siClaude
}

/** The marquee's tools with their logo: the cursor shows the mark and the name, nothing more. */
export function toolMarks(tools: readonly string[]): ToolMark[] {
  return tools.map((name) => {
    const mark = MARKS[name.toLowerCase()]
    return { name, label: name, path: mark?.path, color: mark ? `#${mark.hex}` : undefined }
  })
}
