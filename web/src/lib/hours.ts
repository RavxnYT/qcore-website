import type { DayHours, SpecialDay, WeekHours, Weekday } from '@/data/types'
import { addDays, beirutClock } from './beirut'

const DAY = 24 * 60
export const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const

const toMinutes = (time: string) => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number)
  return hours * 60 + minutes
}

/** "17:00" becomes "5 PM", "00:30" becomes "12:30 AM". */
export function formatTime(time: string) {
  const total = toMinutes(time) % DAY
  const hour = Math.floor(total / 60)
  const minute = total % 60
  const label = `${hour % 12 || 12}${minute ? `:${String(minute).padStart(2, '0')}` : ''}`
  return `${label} ${hour < 12 ? 'AM' : 'PM'}`
}

/** Opening span in minutes from that day's midnight. The end can pass 1440 (next day). */
function span(day: DayHours) {
  if ('closed' in day) return null
  const start = toMinutes(day.opens)
  const end = toMinutes(day.closes)
  return { start, end: end <= start ? end + DAY : end, day }
}

/** "2 PM – 2 AM", "Closed" or "Open 24 hours". */
export const hoursText = (day: DayHours) =>
  'closed' in day
    ? 'Closed'
    : day.opens === day.closes
      ? 'Open 24 hours'
      : `${formatTime(day.opens)} – ${formatTime(day.closes)}`

export type OpenStatus = { open: true; label: string } | { open: false; label: string }

/**
 * A branch that closes at 5 AM is still open on Monday at 2 AM because of Sunday's hours,
 * so yesterday is checked before today.
 */
export function openStatus(week: WeekHours, now: Date, special: readonly SpecialDay[] = []): OpenStatus {
  const { weekday, minutes, date } = beirutClock(now)
  const on = (offset: number) => {
    const day = addDays(date, offset)
    const other = special.find((entry) => entry.date === day)
    return span(other ? other.hours : week[((weekday + offset + 7) % 7) as Weekday])
  }

  const yesterday = on(-1)
  const today = on(0)
  const lateNight = yesterday && minutes < yesterday.end - DAY ? yesterday : null
  const current = lateNight ?? (today && minutes >= today.start && minutes < today.end ? today : null)

  if (current) {
    const closesNow = current === yesterday ? current.end - DAY : current.end
    // Hours that touch the next opening (24-hour days) are shown as one long opening.
    const next = current === yesterday ? today : on(1)
    if (next && next.start === closesNow % DAY && next.end - next.start === DAY)
      return { open: true, label: 'Open 24 hours' }
    return { open: true, label: `Open until ${formatTime(current.day.closes)}` }
  }

  if (today && minutes < today.start) return { open: false, label: `Opens at ${formatTime(today.day.opens)}` }
  for (let offset = 1; offset <= 7; offset++) {
    const next = on(offset)
    if (!next) continue
    const when = offset === 1 ? 'tomorrow' : DAY_NAMES[(weekday + offset) % 7]
    return { open: false, label: `Opens ${when} at ${formatTime(next.day.opens)}` }
  }
  return { open: false, label: 'Closed' }
}

/** Groups equal days together, Monday first: "Mon–Thu 2 PM – 2 AM". */
export function weekLines(week: WeekHours) {
  const order: Weekday[] = [1, 2, 3, 4, 5, 6, 0]
  const lines: Array<{ first: Weekday; last: Weekday; hours: string }> = []
  for (const day of order) {
    const hours = hoursText(week[day])
    const previous = lines.at(-1)
    if (previous?.hours === hours) previous.last = day
    else lines.push({ first: day, last: day, hours })
  }
  const short = (day: Weekday) => DAY_NAMES[day].slice(0, 3)
  return lines.map(({ first, last, hours }) => ({
    days: lines.length === 1 ? 'Every day' : first === last ? short(first) : `${short(first)}–${short(last)}`,
    hours,
  }))
}
