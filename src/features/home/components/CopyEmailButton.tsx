'use client'

import { copyEmail } from '@/features/shell/copy-email'

interface CopyEmailButtonProps {
  readonly email: string
  readonly className?: string
  readonly label?: string
}

/** Copies the address and confirms with the toast (S0, S1.6). */
export function CopyEmailButton({ email, className, label = 'Copy email' }: CopyEmailButtonProps) {
  return (
    <button
      type="button"
      className={className}
      data-cursor="Copy email"
      onClick={() => void copyEmail(email)}
    >
      {label}
    </button>
  )
}
