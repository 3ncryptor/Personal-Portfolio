import { cacheLife } from 'next/cache'
import { codeToHtml } from 'shiki'

import { CopyButton } from './CopyButton'

interface CodeBlockProps {
  readonly value: string
  readonly lang: string | null | undefined
  readonly title?: string | undefined
}

const KNOWN = new Set([
  'ts',
  'tsx',
  'js',
  'jsx',
  'json',
  'bash',
  'sh',
  'shell',
  'c',
  'go',
  'python',
  'py',
  'yaml',
  'diff',
  'css',
  'html',
  'sql',
  'rust',
  'md'
])

/**
 * Shiki's highlighter loads grammars lazily, which prerendering treats as uncached I/O. Caching
 * the result keeps pages static and highlights each snippet once.
 */
async function highlight(value: string, language: string): Promise<string> {
  'use cache'
  cacheLife('max')
  return codeToHtml(value, {
    lang: language,
    themes: { light: 'github-light', dark: 'github-dark-dimmed' },
    defaultColor: false
  })
}

/** Code with Shiki highlighting in both themes (buildPlan §9.5); a copy button; no client JS for colour. */
export async function CodeBlock({ value, lang, title }: CodeBlockProps) {
  const language = lang && KNOWN.has(lang) ? lang : 'text'
  const html = await highlight(value, language)
  return (
    <figure className="code">
      <div className="code-head">
        <span>{title ?? (language === 'text' ? '' : language)}</span>
        <CopyButton text={value} />
      </div>
      {/* Shiki escapes the code and emits only spans with colour variables */}
      <div className="code-body" dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  )
}
