import { describe, expect, it } from 'vitest'
import type { Tournament } from '@/data/types'
import { currentEvent, EVENT_LASTS, prizeTotal, startOf, timeLeft } from './event'

const HOUR = 3_600_000
const START = Date.UTC(2027, 0, 2, 15)
const event = (values: Partial<Tournament> = {}) => ({
  slug: 'a',
  startsAt: new Date(START).toISOString(),
  status: 'registration_open' as Tournament['status'],
  isDemo: false,
  ...values,
})

describe('which tournament the home page shows', () => {
  it('the next one before it starts', () => {
    const later = event({ slug: 'b', startsAt: new Date(START + 100 * HOUR).toISOString() })
    const now = currentEvent([later, event()], START - 1)
    expect(now).toMatchObject({ kind: 'upcoming', start: START })
    expect(now.tournament?.slug).toBe('a')
  })
  it('live from the start until staff end it or the time is over', () => {
    expect(currentEvent([event()], START).kind).toBe('live')
    expect(currentEvent([event()], START + EVENT_LASTS - 1).kind).toBe('live')
    expect(currentEvent([event()], START + EVENT_LASTS).kind).toBe('none')
    expect(currentEvent([event({ status: 'completed' })], START + 1).kind).toBe('none')
    // Staff started early or it runs long.
    expect(currentEvent([event({ status: 'live' })], START - HOUR).kind).toBe('live')
    expect(currentEvent([event({ status: 'live' })], START + 2 * EVENT_LASTS).kind).toBe('live')
  })
  it('a running one comes before the next one', () => {
    const later = event({ slug: 'b', startsAt: new Date(START + 100 * HOUR).toISOString() })
    expect(currentEvent([later, event()], START + HOUR).tournament?.slug).toBe('a')
  })
  it('none without tournaments', () => {
    expect(currentEvent([], START)).toEqual({ kind: 'none', tournament: null, start: null })
  })
  it('a demo event comes back every week, a real one never does', () => {
    const demo = event({ isDemo: true })
    for (const weeks of [0, 1, 7, 60]) {
      const now = START + EVENT_LASTS + weeks * 7 * 24 * HOUR
      const start = startOf(demo, now)
      expect((start - START) % (7 * 24 * HOUR)).toBe(0)
      expect(start).toBeGreaterThan(now)
      expect(start - now).toBeLessThanOrEqual(7 * 24 * HOUR)
      expect(startOf(event(), now)).toBe(START)
    }
    expect(startOf(demo, START + 1)).toBe(START)
  })
})

describe('countdown and prizes', () => {
  it('counts to zero and stops there', () => {
    expect(timeLeft(START, START - ((2 * 24 + 3) * HOUR + 4 * 60_000 + 5000))).toEqual({
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 5,
    })
    expect(timeLeft(START, START - 1)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 1 })
    expect(timeLeft(START, START + HOUR)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 })
  })
  it('adds the prizes up', () => {
    expect(
      prizeTotal({
        prizes: [
          { place: '1st', amountCents: 30000 },
          { place: '2nd', amountCents: 15050 },
        ],
      }),
    ).toBe(45050)
  })
})
