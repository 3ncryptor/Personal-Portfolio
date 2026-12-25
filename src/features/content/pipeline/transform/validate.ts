import type { Root } from 'mdast'
import { visit } from 'unist-util-visit'

import { DIRECTIVES } from '../../dialect/directives'
import type { Issue } from '../types'

const UNSAFE_URL = /^\s*(javascript|data|vbscript):/i
/** Images live in public/images/ for now (WebP preferred); Cloudinary arrives with the admin panel. */
const IMAGE_SRC = /^(\/images\/[\w./-]+\.(webp|avif|jpe?g|png)|cloudinary:[\w/-]+)$/i

/**
 * Safety and dialect checks (buildPlan §9.2, §9.5). Raw HTML is removed from the tree, unknown
 * directives are reported, images need alt text, and script-like links are errors.
 */
export function validate(tree: Root): Issue[] {
  const issues: Issue[] = []

  // "3:14" and "19:40" parse as inline directives named "14" and "40". An inline directive with an
  // unregistered name goes back to the plain text it was written as.
  visit(tree, 'textDirective', (node, index, parent) => {
    if (DIRECTIVES.has(node.name) || !parent || index === undefined) return undefined
    const label = node.children.map((c) => ('value' in c ? c.value : '')).join('')
    const text = `:${node.name}${label ? `[${label}]` : ''}`
    if (/^[a-z]/i.test(node.name)) {
      issues.push({
        level: 'warning',
        message: `Unknown directive "${node.name}".`,
        line: node.position?.start.line
      })
    }
    parent.children.splice(index, 1, { type: 'text', value: text })
    return index
  })

  visit(tree, 'html', (node, index, parent) => {
    issues.push({
      level: 'warning',
      message: 'Raw HTML is not rendered and was dropped.',
      line: node.position?.start.line
    })
    if (parent && index !== undefined) {
      parent.children.splice(index, 1)
      return index
    }
    return undefined
  })

  visit(tree, (node) => {
    const line = node.position?.start.line
    if (node.type === 'containerDirective' || node.type === 'leafDirective') {
      if (!DIRECTIVES.has(node.name))
        issues.push({ level: 'warning', message: `Unknown directive "${node.name}".`, line })
    }
    if (node.type === 'image' && !node.alt?.trim())
      issues.push({ level: 'error', message: 'Image without alt text.', line })
    if (node.type === 'image' && !UNSAFE_URL.test(node.url) && !IMAGE_SRC.test(node.url)) {
      issues.push({
        level: 'error',
        message: `Image "${node.url}" must be a local /images/ file (webp, avif, jpg, png) or a cloudinary: reference.`,
        line
      })
    }
    if ((node.type === 'link' || node.type === 'image') && UNSAFE_URL.test(node.url)) {
      issues.push({ level: 'error', message: `Unsafe URL "${node.url}".`, line })
    }
  })

  return issues
}
