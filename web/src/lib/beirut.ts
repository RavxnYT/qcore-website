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
