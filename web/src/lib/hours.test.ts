import { describe, expect, it } from 'vitest'
import type { DayHours, WeekHours } from '@/data/types'
import { formatTime, openStatus, weekLines } from './hours'

const every = (day: DayHours): WeekHours => ({ 0: day, 1: day, 2: day, 3: day, 4: day, 5: day, 6: day })
const late = every({ opens: '14:00', closes: '05:00' })
// Winter in Beirut is UTC+2, summer is UTC+3.
const at = (iso: string) => new Date(iso)

describe('openStatus', () => {
  it('is still open after midnight because of the previous day', () => {
    // Monday 02:00 in Beirut
    expect(openStatus(late, at('2026-12-28T00:00:00Z'))).toEqual({ open: true, label: 'Open until 5 AM' })
  })
  it('closes exactly at closing time and says when it opens', () => {
    expect(openStatus(late, at('2026-12-28T02:59:00Z')).open).toBe(true)
    expect(openStatus(late, at('2026-12-28T03:00:00Z'))).toEqual({ open: false, label: 'Opens at 2 PM' })
  })
  it('uses only the previous day after midnight', () => {
    const sundayClosed: WeekHours = { ...late, 0: { closed: true } }
    expect(openStatus(sundayClosed, at('2026-12-28T00:00:00Z'))).toEqual({
      open: false,
      label: 'Opens at 2 PM',
    })
  })
  it('handles closing at midnight', () => {
    const midnight = every({ opens: '12:00', closes: '00:00' })
    expect(openStatus(midnight, at('2026-12-28T21:59:00Z'))).toEqual({
      open: true,
      label: 'Open until 12 AM',
    })
    expect(openStatus(midnight, at('2026-12-28T22:00:00Z')).open).toBe(false)
  })
  it('handles 24-hour days', () => {
    const always = every({ opens: '00:00', closes: '00:00' })
    for (const time of ['2026-12-28T22:00:00Z', '2026-12-28T10:00:00Z']) {
      expect(openStatus(always, at(time))).toEqual({ open: true, label: 'Open 24 hours' })
    }
  })
  it('skips closed days and names the next one', () => {
    const weekend: WeekHours = { ...every({ closed: true }), 5: { opens: '16:00', closes: '02:00' } }
    expect(openStatus(weekend, at('2026-12-28T10:00:00Z'))).toEqual({
      open: false,
      label: 'Opens Friday at 4 PM',
    })
    expect(openStatus(every({ closed: true }), at('2026-12-28T10:00:00Z')).label).toBe('Closed')
  })
  it('follows daylight saving in Beirut', () => {
    // The same UTC time is 04:30 in winter and 05:30 in summer.
    expect(openStatus(late, at('2026-01-15T02:30:00Z')).open).toBe(true)
    expect(openStatus(late, at('2026-07-15T02:30:00Z')).open).toBe(false)
  })
})

describe('labels', () => {
  it('formats times', () => {
    expect(['00:00', '12:00', '17:30'].map(formatTime)).toEqual(['12 AM', '12 PM', '5:30 PM'])
  })
  it('groups equal days', () => {
    expect(weekLines(late)).toEqual([{ days: 'Every day', hours: '2 PM – 5 AM' }])
    const mixed: WeekHours = {
      ...late,
      5: { opens: '12:00', closes: '05:00' },
      6: { opens: '12:00', closes: '05:00' },
    }
    expect(weekLines(mixed).map((line) => line.days)).toEqual(['Mon–Thu', 'Fri–Sat', 'Sun'])
  })
})
