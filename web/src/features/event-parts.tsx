'use client'
import { useSyncExternalStore } from 'react'
import type { Tournament } from '@/data/types'
import { formatBeirut } from '@/lib/beirut'
import { startOf, timeLeft } from '@/lib/event'
import { FROZEN_NOW, testMode } from '@/lib/test-mode'
import { useNow } from '@/lib/use-now'

/** Date and hour in Beirut. On the pre-built page it is the saved date, in the browser the next one for demo events. */
export function EventDate({ tournament }: { tournament: Pick<Tournament, 'startsAt' | 'isDemo'> }) {
  const now = useNow()
  const start = now ? startOf(tournament, now.getTime()) : Date.parse(tournament.startsAt)
  return <time dateTime={new Date(start).toISOString()}>{formatBeirut(new Date(start).toISOString())}</time>
}

const second = () => Math.floor((testMode().freeze ? FROZEN_NOW : Date.now()) / 1000)
const everySecond = (notify: () => void) => {
  const id = setInterval(notify, 1000)
  return () => clearInterval(id)
}
const two = (value: number) => String(value).padStart(2, '0')

/** Time until the start. The numbers are for the eye; screen readers get one calm sentence instead. */
export function Countdown({ until }: { until: number }) {
  const now = useSyncExternalStore(everySecond, second, () => null)
  const left = now === null ? null : timeLeft(until, now * 1000)
  const parts = [
    ['Days', left?.days],
    ['Hours', left?.hours],
    ['Min', left?.minutes],
    ['Sec', left?.seconds],
  ] as const
  return (
    <div className="countdown" role="timer" aria-label="Time until the start">
      <span className="sr-only">
        {left ? `${left.days} days, ${left.hours} hours and ${left.minutes} minutes` : 'Counting'}
      </span>
      {parts.map(([label, value]) => (
        <span key={label} aria-hidden>
          <b>{value === undefined ? '--' : two(value)}</b>
          <small className="hud">{label}</small>
        </span>
      ))}
    </div>
  )
}

/** Taken and free places as slanted bars, like the ones on the sign. */
export function Places({ taken, all, unit }: { taken: number; all: number; unit: string }) {
  const free = Math.max(0, all - taken)
  return (
    <div className="grid gap-2">
      <p className="font-semibold">
        {free ? `${free} of ${all} places left` : `All ${all} places are taken`}
      </p>
      {all <= 32 && (
        <div className="places" aria-hidden>
          {Array.from({ length: all }, (_, i) => (
            <i key={i} data-taken={i < taken || undefined} />
          ))}
        </div>
      )}
      <span className="sr-only">
        {taken} {unit} have registered.
      </span>
    </div>
  )
}
