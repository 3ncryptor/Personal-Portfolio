import type { Root } from 'mdast'
import { parse as parseYaml } from 'yaml'

import { type FrontMatter, frontMatterSchema } from '../../dialect/frontmatter'
import type { Issue } from '../types'

/** Reads and validates the YAML front matter; a missing or invalid block is an error. */
export function readFrontMatter(tree: Root): { meta: FrontMatter | null; issues: Issue[] } {
  const node = tree.children.find((n) => n.type === 'yaml')
  if (!node) return { meta: null, issues: [{ level: 'error', message: 'Missing front matter.' }] }
  let raw: unknown
  try {
    raw = parseYaml(node.value)
  } catch (error) {
    return {
      meta: null,
      issues: [{ level: 'error', message: `Front matter is not valid YAML: ${String(error)}` }]
    }
  }
  const result = frontMatterSchema.safeParse(raw)
  if (result.success) return { meta: result.data, issues: [] }
  return {
    meta: null,
    issues: result.error.issues.map((i) => ({
      level: 'error' as const,
      message: `Front matter ${i.path.join('.') || '(root)'}: ${i.message}`
    }))
  }
}
