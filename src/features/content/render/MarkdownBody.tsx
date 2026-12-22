import type { Heading, List, ListItem, PhrasingContent, Root, RootContent, Table } from 'mdast'
import type { ContainerDirective, LeafDirective, TextDirective } from 'mdast-util-directive'
import { toString } from 'mdast-util-to-string'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { Glyph } from '@/features/glyph/Glyph'

import { CodeBlock } from './blocks/CodeBlock'
import { Figure } from './blocks/Figure'
import { Diagram } from './blocks/Diagram'
import { Terminal } from './blocks/Terminal'

/**
 * Renders the glyph-stripped tree from derive() (buildPlan §9.4). It walks mdast directly into
 * React, so only the node types listed here can ever reach the page; raw HTML was already dropped.
 */
export function MarkdownBody({ tree }: { readonly tree: Root }) {
  return <div className="prose">{blocks(tree.children.filter((n) => n.type !== 'yaml'))}</div>
}

const SAFE_URL = /^(https?:|mailto:|\/|#)/i

function href(url: string): string | null {
  return SAFE_URL.test(url.trim()) ? url : null
}

function inline(nodes: readonly PhrasingContent[]): ReactNode[] {
  return nodes.map((n, i) => inlineNode(n, i))
}

function inlineNode(n: PhrasingContent, key: number): ReactNode {
  switch (n.type) {
    case 'text':
      return n.value
    case 'emphasis':
      return <em key={key}>{inline(n.children)}</em>
    case 'strong':
      return <strong key={key}>{inline(n.children)}</strong>
    case 'delete':
      return <del key={key}>{inline(n.children)}</del>
    case 'inlineCode':
      return <code key={key}>{n.value}</code>
    case 'break':
      return <br key={key} />
    case 'link': {
      const url = href(n.url)
      if (!url) return <span key={key}>{inline(n.children)}</span>
      const external = /^https?:/i.test(url)
      return external ? (
        <a
          key={key}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor={`${new URL(url).hostname.replace(/^www\./, '')} ↗`}
        >
          {inline(n.children)}
        </a>
      ) : (
        <Link key={key} href={url}>
          {inline(n.children)}
        </Link>
      )
    }
    case 'image':
      return <Figure key={key} src={n.url} alt={n.alt ?? ''} caption={n.title} inline />
    case 'textDirective':
      return textDirective(n, key)
    default:
      return 'children' in n ? inline(n.children) : null
  }
}

function textDirective(n: TextDirective, key: number): ReactNode {
  const glyph = (n.data as { glyph?: { id: string; length: number; lines: string[] } } | undefined)
    ?.glyph
  if (n.name === 'glyph' && glyph) return <Glyph key={key} {...glyph} />
  return <span key={key}>{inline(n.children)}</span>
}

function blocks(nodes: readonly RootContent[]): ReactNode[] {
  const out: ReactNode[] = []
  let chapter: string | null = null
  let chapterNumber = 0
  nodes.forEach((n, i) => {
    if (n.type === 'leafDirective' && n.name === 'chapter') {
      chapter = toString(n)
      return
    }
    if (n.type === 'heading' && n.depth === 2 && chapter !== null) {
      chapterNumber += 1
      out.push(chapterHeading(n, chapterNumber, chapter, i))
      chapter = null
      return
    }
    out.push(block(n, i))
  })
  return out
}

function headingId(n: Heading): string | undefined {
  const data: { hProperties?: { id?: unknown } } | undefined = n.data
  const id = data?.hProperties?.id
  return typeof id === 'string' ? id : undefined
}

function chapterHeading(n: Heading, number: number, name: string, key: number): ReactNode {
  return (
    <header key={key} className="chapter" id={headingId(n)} data-chapter={number}>
      <p className="chapter-kicker">
        <span className="chapter-num">{String(number).padStart(2, '0')}</span>
        <span aria-hidden="true"> · </span>
        {name}
      </p>
      <h2>{inline(n.children)}</h2>
    </header>
  )
}

function block(n: RootContent, key: number): ReactNode {
  switch (n.type) {
    case 'paragraph': {
      // a paragraph that is only an image becomes a figure, not an image inside a <p>
      const only = n.children.length === 1 ? n.children[0] : undefined
      if (only?.type === 'image')
        return <Figure key={key} src={only.url} alt={only.alt ?? ''} caption={only.title} />
      return <p key={key}>{inline(n.children)}</p>
    }
    case 'heading': {
      const H = `h${Math.min(Math.max(n.depth, 2), 4)}` as 'h2' | 'h3' | 'h4'
      return (
        <H key={key} id={headingId(n)}>
          {inline(n.children)}
        </H>
      )
    }
    case 'blockquote':
      return <blockquote key={key}>{blocks(n.children)}</blockquote>
    case 'list':
      return list(n, key)
    case 'thematicBreak':
      return <hr key={key} />
    case 'table':
      return table(n, key)
    case 'code':
      return code(n.value, n.lang, n.meta, key)
    case 'containerDirective':
      return container(n, key)
    case 'leafDirective':
      return leaf(n, key)
    default:
      return null
  }
}

function list(n: List, key: number, className?: string): ReactNode {
  const items = n.children.map((li: ListItem, i) => <li key={i}>{blocks(li.children)}</li>)
  return n.ordered ? (
    <ol key={key} className={className} start={n.start ?? undefined}>
      {items}
    </ol>
  ) : (
    <ul key={key} className={className}>
      {items}
    </ul>
  )
}

function table(n: Table, key: number): ReactNode {
  const [head, ...rows] = n.children
  return (
    <div key={key} className="table-wrap">
      <table>
        {head && (
          <thead>
            <tr>
              {head.children.map((c, i) => (
                <th key={i}>{inline(c.children)}</th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri}>
              {r.children.map((c, i) => (
                <td key={i}>{inline(c.children)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function code(
  value: string,
  lang: string | null | undefined,
  meta: string | null | undefined,
  key: number
): ReactNode {
  if (lang === 'terminal') return <Terminal key={key} value={value} />
  if (lang === 'diagram') return <Diagram key={key} kind={meta?.trim() || 'diagram'} spec={value} />
  const title = meta?.match(/title="([^"]+)"/)?.[1]
  return <CodeBlock key={key} value={value} lang={lang} title={title} />
}

function attr(n: ContainerDirective | LeafDirective, name: string): string | undefined {
  const v = n.attributes?.[name]
  return v === null ? undefined : v
}

function container(n: ContainerDirective, key: number): ReactNode {
  switch (n.name) {
    case 'lead':
      return (
        <div key={key} className="lead">
          {blocks(n.children)}
        </div>
      )
    case 'metrics': {
      // Key numbers: each list item is "**77** screens, every one connected".
      const list = n.children.find((c): c is List => c.type === 'list')
      if (!list) return null
      return (
        <ul key={key} className="metrics">
          {list.children.map((item, i) => {
            const para = item.children[0]
            const kids = para && para.type === 'paragraph' ? para.children : []
            const [first, ...rest] = kids
            const number = first?.type === 'strong' ? first : null
            return (
              <li key={i}>
                {number && <span className="metric-value">{inline(number.children)}</span>}
                <span className="metric-label">{inline(number ? rest : kids)}</span>
              </li>
            )
          })}
        </ul>
      )
    }
    case 'pullquote':
      return (
        <blockquote key={key} className="pullquote">
          {blocks(n.children)}
        </blockquote>
      )
    case 'callout': {
      const tone = attr(n, 'tone') ?? 'note'
      return (
        <aside key={key} className="callout" data-tone={tone}>
          {attr(n, 'title') && <p className="callout-title">{attr(n, 'title')}</p>}
          {blocks(n.children)}
        </aside>
      )
    }
    case 'checklist':
    case 'steps': {
      const listNode = n.children.find((c): c is List => c.type === 'list')
      return listNode ? list(listNode, key, n.name) : null
    }
    case 'signoff':
      return signoff(n, key)
    case 'gallery': {
      const images = n.children.flatMap((c) =>
        c.type === 'paragraph' ? c.children.filter((x) => x.type === 'image') : []
      )
      return (
        <div key={key} className="gallery">
          {images.map((img, i) => (
            <Figure key={i} src={img.url} alt={img.alt ?? ''} caption={img.title} />
          ))}
        </div>
      )
    }
    default:
      return <div key={key}>{blocks(n.children)}</div>
  }
}

function signoff(n: ContainerDirective, key: number): ReactNode {
  const lines = toString(n, { includeImageAlt: false })
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
  const LABELS: Record<string, string> = {
    facts: 'Facts',
    ethics: 'Ethics',
    verified: 'Verified',
    version: 'Version'
  }
  return (
    <aside key={key} className="signoff">
      <dl>
        {lines.map((l) => {
          const m = l.match(/^(\w+):\s*(.*)$/)
          const label = m?.[1] ? (LABELS[m[1]] ?? m[1]) : null
          return (
            <div key={l}>
              {label && <dt>{label}</dt>}
              <dd>{m ? m[2] : l}</dd>
            </div>
          )
        })}
      </dl>
    </aside>
  )
}

function leaf(n: LeafDirective, key: number): ReactNode {
  return <p key={key}>{inline(n.children)}</p>
}
