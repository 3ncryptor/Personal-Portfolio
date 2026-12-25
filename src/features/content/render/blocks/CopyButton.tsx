'use client'

import { toast } from '@/features/shell/toast'

/** Copies a code block; confirms with the shared toast. */
export function CopyButton({ text }: { readonly text: string }) {
  return (
    <button
      type="button"
      className="code-copy pressable"
      data-cursor="Copy code"
      onClick={() => {
        navigator.clipboard.writeText(text).then(
          () => toast('Copied'),
          () => toast('Could not copy')
        )
      }}
    >
      Copy
    </button>
  )
}
