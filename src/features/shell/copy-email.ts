'use client'

import { toast } from './toast'

/** Copy the address and confirm with a toast; falls back to opening the mail app. */
export async function copyEmail(email: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(email)
    toast('Email copied')
  } catch {
    window.location.href = `mailto:${email}`
  }
}
