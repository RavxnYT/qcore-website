import { describe, expect, it } from 'vitest'
import { addDays, daySpan, formatClock, formatDay, fromBeirut, loungeDay, toBeirut } from './beirut'

describe('times in Beirut', () => {
  it('turns the clock on the wall into a moment and back, in winter and in summer', () => {
    expect(fromBeirut('2027-01-02T17:00').toISOString()).toBe('2027-01-02T15:00:00.000Z')
    expect(fromBeirut('2027-07-02T17:00').toISOString()).toBe('2027-07-02T14:00:00.000Z')
    for (let hour = 0; hour < 24 * 400; hour += 7) {
      const moment = new Date(Date.UTC(2027, 0, 1, hour))
      const back = fromBeirut(toBeirut(moment)).getTime() - moment.getTime()
      // In the night in which the clock goes back, one hour exists twice.
      expect([0, -3_600_000, 3_600_000]).toContain(back)
      if (back) expect(toBeirut(new Date(moment.getTime() + back))).toBe(toBeirut(moment))
    }
  })
  it('counts the night to the day on which it began', () => {
    expect(loungeDay(new Date('2027-01-05T00:30:00Z'))).toBe('2027-01-04') // 2:30 at night
    expect(loungeDay(new Date('2027-01-05T05:00:00Z'))).toBe('2027-01-05')
    expect(daySpan('2027-01-04').map((date) => date.toISOString())).toEqual([
      '2027-01-04T04:00:00.000Z',
      '2027-01-05T04:00:00.000Z',
    ])
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })
  it('writes days and times like people do', () => {
    expect(formatDay('2026-12-29')).toBe('Tuesday 29 December')
    expect([formatClock('2027-01-02T15:00:00Z'), formatClock('2027-01-02T22:30:00Z')]).toEqual([
      '5 PM',
      '12:30 AM',
    ])
  })
})
