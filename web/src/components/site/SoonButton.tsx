'use client'
import type { ReactNode } from 'react'
import { showToast } from '@/stores/toast'

/** Stands in for a link that the owner has not sent yet. */
export function SoonButton({
  label,
  className,
  children,
}: {
  label: string
  className: string
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={`Qcore on ${label}, coming soon`}
      data-magnetic
      className={className}
      onClick={() => showToast(`Our ${label} link is coming soon.`)}
    >
      {children}
    </button>
  )
}
