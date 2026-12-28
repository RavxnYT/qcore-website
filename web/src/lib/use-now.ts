'use client'
import { useSyncExternalStore } from 'react'
import { FROZEN_NOW, testMode } from './test-mode'

const minute = () => Math.floor((testMode().freeze ? FROZEN_NOW : Date.now()) / 60_000)
const subscribe = (notify: () => void) => {
  const id = setInterval(notify, 5_000)
  document.addEventListener('visibilitychange', notify)
  return () => {
    clearInterval(id)
    document.removeEventListener('visibilitychange', notify)
  }
}

/** The current time, updated each minute. null on the server, because pages are pre-built. */
export function useNow() {
  const value = useSyncExternalStore(subscribe, minute, () => null)
  return value === null ? null : new Date(value * 60_000)
}
