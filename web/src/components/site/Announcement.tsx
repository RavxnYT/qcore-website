'use client'
import { useState, useSyncExternalStore } from 'react'
import { TransitionLink } from '@/components/nav/TransitionLink'
import type { Announcement as Message } from '@/data/types'

const KEY = 'qcore-announcement'
const closedText = () => {
  try {
    return sessionStorage.getItem(KEY)
  } catch {
    return null
  }
}
const never = () => () => {}

/** A short message from the admin panel. It covers nothing in the page itself, and stays away once it is closed. */
export function Announcement({ text, link }: Message) {
  // Not in the finished page, because only the browser knows whether it was closed before.
  const before = useSyncExternalStore(never, closedText, () => text)
  const [closed, setClosed] = useState(false)
  if (closed || before === text) return null
  return (
    <aside aria-label="Announcement" className="announcement cut panel">
      <p>
        {text}{' '}
        {link &&
          (link.startsWith('/') ? (
            <TransitionLink href={link} className="font-semibold underline underline-offset-4">
              More
            </TransitionLink>
          ) : (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline underline-offset-4"
            >
              More<span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
      </p>
      <button
        type="button"
        className="min-h-11 shrink-0 px-2 font-semibold underline underline-offset-4"
        onClick={() => {
          setClosed(true)
          try {
            sessionStorage.setItem(KEY, text)
          } catch {
            // Then it comes back on the next page.
          }
        }}
      >
        Close
      </button>
    </aside>
  )
}
