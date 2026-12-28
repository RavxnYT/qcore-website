import type { Tournament } from '@/data/types'

const HOUR = 3_600_000
const WEEK = 7 * 24 * HOUR
/** A tournament counts as running for this long after its start, if staff have not said anything else. */
export const EVENT_LASTS = 8 * HOUR

/**
 * When a tournament starts, in milliseconds. A demo event has no real date, so it comes back every week. Otherwise the
 * published pages, which are only built now and then, would soon count down to a day in the past.
 */
export function startOf({ startsAt, isDemo }: Pick<Tournament, 'startsAt' | 'isDemo'>, now: number) {
  const start = Date.parse(startsAt)
  const over = now - start - EVENT_LASTS
  return isDemo && over >= 0 ? start + (Math.floor(over / WEEK) + 1) * WEEK : start
}

export type CurrentEvent<T> =
  | { kind: 'upcoming' | 'live'; tournament: T; start: number }
  | { kind: 'none'; tournament: null; start: null }

/** The tournament that the home page talks about: a running one, otherwise the next one, otherwise none. */
export function currentEvent<T extends Pick<Tournament, 'startsAt' | 'isDemo' | 'status'>>(
  tournaments: readonly T[],
  now: number,
): CurrentEvent<T> {
  const open = tournaments
    .filter(({ status }) => status !== 'completed')
    .map((tournament) => ({ tournament, start: startOf(tournament, now) }))
    .sort((a, b) => a.start - b.start)
  const live = open.find(
    ({ tournament, start }) => tournament.status === 'live' || (now >= start && now < start + EVENT_LASTS),
  )
  if (live) return { kind: 'live', ...live }
  const next = open.find(({ start }) => start > now)
  return next ? { kind: 'upcoming', ...next } : { kind: 'none', tournament: null, start: null }
}

/** Days, hours, minutes and seconds until then. Never below zero. */
export function timeLeft(until: number, now: number) {
  const seconds = Math.max(0, Math.ceil((until - now) / 1000))
  return {
    days: Math.floor(seconds / 86_400),
    hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
  }
}

export const prizeTotal = ({ prizes }: Pick<Tournament, 'prizes'>) =>
  prizes.reduce((sum, prize) => sum + prize.amountCents, 0)
