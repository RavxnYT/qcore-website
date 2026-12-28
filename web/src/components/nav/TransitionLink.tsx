'use client'
import Link from 'next/link'
import type { ComponentProps } from 'react'
import { go } from '@/gl/transitions/director'

type Props = Omit<ComponentProps<typeof Link>, 'href' | 'onNavigate'> & { href: string }

/**
 * A normal link with a page transition. New tab, middle click, prefetching, and pages without JavaScript
 * work as usual, because onNavigate runs only for plain clicks inside the app.
 */
export function TransitionLink({ href, ...props }: Props) {
  return (
    <Link
      href={href}
      onNavigate={(event) => {
        event.preventDefault()
        go(href)
      }}
      {...props}
    />
  )
}
