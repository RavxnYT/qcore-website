const parts = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Beirut',
  weekday: 'short',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** The wall clock in Beirut. Intl handles daylight saving. */
export function beirutClock(now: Date) {
  const value = Object.fromEntries(parts.formatToParts(now).map((part) => [part.type, part.value]))
  return {
    weekday: DAYS.indexOf(value.weekday ?? 'Sun'),
    minutes: Number(value.hour) * 60 + Number(value.minute),
    date: `${value.year}-${value.month}-${value.day}`,
  }
}

const dateTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Beirut',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})
export const formatBeirut = (iso: string) => dateTime.format(new Date(iso))

const pad = (value: number) => String(value).padStart(2, '0')
/** "2027-01-02T17:00" as the clock on the wall in Beirut shows it, for date fields. */
export function toBeirut(date: Date) {
  const { date: day, minutes } = beirutClock(date)
  return `${day}T${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
}
/** The other way round. The second look is for the nights in which the clock changes. */
export function fromBeirut(local: string) {
  const wanted = Date.parse(`${local}:00Z`)
  const shift = (at: number) => Date.parse(`${toBeirut(new Date(at))}:00Z`) - at
  const first = wanted - shift(wanted)
  return new Date(wanted - shift(first))
}
export const addDays = (day: string, count: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + count * 86_400_000).toISOString().slice(0, 10)
/** A night in the lounge belongs to the day on which it began, so a new day starts at 6 in the morning. */
const DAY_STARTS = 6
export function loungeDay(now: Date) {
  const { date, minutes } = beirutClock(now)
  return minutes < DAY_STARTS * 60 ? addDays(date, -1) : date
}
/** Begin and end of such a day. */
export const daySpan = (day: string) =>
  [day, addDays(day, 1)].map((date) => fromBeirut(`${date}T${pad(DAY_STARTS)}:00`)) as [Date, Date]
const longDay = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})
export const formatDay = (day: string) => longDay.format(new Date(`${day}T12:00:00Z`))
const clockOnly = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Beirut',
  hour: 'numeric',
  minute: '2-digit',
})
export const formatClock = (iso: string) => clockOnly.format(new Date(iso)).replace(':00', '')
