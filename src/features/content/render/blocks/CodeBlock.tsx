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

/** Code with Shiki highlighting in both themes (buildPlan §9.5); a copy button; no client JS for colour. */
export async function CodeBlock({ value, lang, title }: CodeBlockProps) {
  const language = lang && KNOWN.has(lang) ? lang : 'text'
  const html = await codeToHtml(value, {
    lang: language,
    themes: { light: 'github-light', dark: 'github-dark-dimmed' },
    defaultColor: false
  })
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
