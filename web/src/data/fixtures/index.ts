import type { Branch, Game, Package, RigPart, SocialLink, Tournament, WeekHours } from '../types'

// DEMO DATA. Prices, hours and counts are placeholders until the owner sets real ones in the admin panel.
// Names, the first two addresses and the first two phone numbers are real.

const week = (weekdays: [string, string], weekend: [string, string]): WeekHours => {
  const a = { opens: weekdays[0], closes: weekdays[1] }
  const b = { opens: weekend[0], closes: weekend[1] }
  return { 0: a, 1: a, 2: a, 3: a, 4: a, 5: b, 6: b }
}
const maps = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`

export const games: Game[] = [
  { slug: 'cs2', name: 'CS2', genre: 'Tactical shooter', format: '5 v 5', hue: 75, art: 'sand' },
  { slug: 'dota-2', name: 'Dota 2', genre: 'MOBA', format: '5 v 5', hue: 25, art: 'river' },
  {
    slug: 'league-of-legends',
    name: 'League of Legends',
    genre: 'MOBA',
    format: '5 v 5',
    hue: 235,
    art: 'magic',
  },
  {
    slug: 'fortnite',
    name: 'Fortnite',
    genre: 'Battle royale',
    format: 'Solo to squads',
    hue: 300,
    art: 'storm',
  },
  { slug: 'pubg', name: 'PUBG', genre: 'Battle royale', format: 'Solo to squads', hue: 95, art: 'field' },
]
const allGames = games.map((game) => game.slug)

export const branches: Branch[] = [
  {
    slug: 'tabarja',
    name: 'Qcore Tabarja',
    shortName: 'Tabarja',
    area: 'Tabarja',
    address: 'Jbeil–Jounieh Highway, Tabarja',
    phone: '96171748676',
    phoneLabel: '71 748 676',
    coordinates: { lat: 34.0261588, lng: 35.6313641 },
    mapsUrl: maps('34.0261588,35.6313641'),
    art: 'road',
    photo: null,
    hours: week(['12:00', '05:00'], ['12:00', '05:00']),
    specialDays: [],
    counts: { pc: 60, console: 6, billiards: 8, vip: 2 },
    gameSlugs: allGames,
    demo: ['hours', 'counts', 'games'],
  },
  {
    slug: 'aqua',
    name: 'Qcore Aqua',
    shortName: 'Aqua',
    area: 'Tabarja',
    address: 'Tabarja Aquagate, Tabarja',
    phone: '96171851565',
    phoneLabel: '71 851 565',
    coordinates: { lat: 34.0169775, lng: 35.6305742 },
    mapsUrl: maps('34.0169775,35.6305742'),
    art: 'water',
    photo: null,
    hours: week(['14:00', '02:00'], ['12:00', '04:00']),
    specialDays: [],
    counts: { pc: 30, console: 8, billiards: 6, vip: 1 },
    gameSlugs: allGames,
    demo: ['hours', 'counts', 'games'],
  },
  {
    slug: 'kfarhabab',
    name: 'Qcore Kfarhabab',
    shortName: 'Kfarhabab',
    area: 'Kfarhabab',
    address: 'Kfarhabab, Keserwan',
    phone: '96176851565',
    phoneLabel: '76 851 565',
    coordinates: null,
    mapsUrl: maps('Kfarhbab, Keserwan, Lebanon'),
    art: 'hills',
    photo: null,
    hours: week(['14:00', '03:00'], ['12:00', '04:00']),
    specialDays: [],
    counts: { pc: 40, console: 4, billiards: 5, vip: 1 },
    gameSlugs: allGames,
    demo: ['hours', 'counts', 'games', 'address', 'phone'],
  },
  {
    slug: 'zouk',
    name: 'Qcore Zouk',
    shortName: 'Zouk',
    area: 'Zouk Mosbeh',
    address: 'Main Road, Zouk Mosbeh',
    phone: '96170851565',
    phoneLabel: '70 851 565',
    coordinates: null,
    mapsUrl: maps('Zouk Mosbeh Main Road, Lebanon'),
    art: 'street',
    photo: null,
    hours: week(['12:00', '00:00'], ['12:00', '02:00']),
    specialDays: [],
    counts: { pc: 50, console: 4, billiards: 4, vip: 2 },
    gameSlugs: allGames,
    demo: ['hours', 'counts', 'games', 'address', 'phone'],
  },
]

export const packages: Package[] = [
  {
    slug: 'rookie',
    className: 'Rookie',
    tagline: 'One hour, any PC',
    kind: 'pc',
    priceCents: 200,
    minutes: 60,
    features: ['Any standard PC', 'All installed games'],
    isDemo: true,
  },
  {
    slug: 'ranked',
    className: 'Ranked',
    tagline: 'A proper session',
    kind: 'pc',
    priceCents: 800,
    minutes: 300,
    features: ['Five hours, use them any day', 'Any standard PC', 'One soft drink'],
    isDemo: true,
  },
  {
    slug: 'squad',
    className: 'Squad',
    tagline: 'Five seats, side by side',
    kind: 'mixed',
    priceCents: 3000,
    minutes: 240,
    features: ['Five PCs in one row', 'Four hours each', 'Reserved in advance'],
    isDemo: true,
  },
  {
    slug: 'night-raid',
    className: 'Night Raid',
    tagline: 'Late until closing',
    kind: 'pc',
    priceCents: 1000,
    minutes: 360,
    features: ['From 11 PM', 'Any standard PC', 'One snack and one drink'],
    isDemo: true,
  },
  {
    slug: 'shark',
    className: 'Shark',
    tagline: 'Your own table',
    kind: 'billiards',
    priceCents: 600,
    minutes: 60,
    features: ['One hour, one table', 'Cues and chalk included', 'Up to four players'],
    isDemo: true,
  },
]

/** Next given weekday at a Beirut evening hour, so the demo tournaments are always in the future. */
function upcoming(weekday: number, hourUtc: number, weeksAhead = 0) {
  const date = new Date()
  const days = ((weekday - date.getUTCDay() + 7) % 7 || 7) + weeksAhead * 7
  date.setUTCDate(date.getUTCDate() + days)
  date.setUTCHours(hourUtc, 0, 0, 0)
  return date.toISOString()
}

export const tournaments: Tournament[] = [
  {
    slug: 'core-clash-cs2',
    title: 'Core Clash',
    gameSlug: 'cs2',
    discipline: 'esports',
    branchSlug: 'tabarja',
    startsAt: upcoming(6, 15),
    format: 'Single elimination',
    teamSize: 5,
    capacity: 8,
    registered: 5,
    prizes: [
      { place: '1st', amountCents: 30000 },
      { place: '2nd', amountCents: 15000 },
      { place: '3rd', amountCents: 5000 },
    ],
    matches: [],
    status: 'registration_open',
    isDemo: true,
  },
  {
    slug: 'eight-ball-open',
    title: 'Eight Ball Open',
    gameSlug: null,
    discipline: 'billiards',
    branchSlug: 'aqua',
    startsAt: upcoming(0, 16, 1),
    format: 'Double elimination, race to 5',
    teamSize: 1,
    capacity: 16,
    registered: 9,
    prizes: [
      { place: '1st', amountCents: 15000 },
      { place: '2nd', amountCents: 7500 },
    ],
    matches: [],
    status: 'registration_open',
    isDemo: true,
  },
]

/** Names only. Models and sizes are added in the admin panel once they are confirmed (plan C5). */
export const rigParts: RigPart[] = [
  { slug: 'case', name: 'Case', spec: null },
  { slug: 'board', name: 'Motherboard', spec: null },
  { slug: 'cpu', name: 'Processor', spec: null },
  { slug: 'cooler', name: 'Cooler', spec: null },
  { slug: 'gpu', name: 'Graphics card', spec: null },
  { slug: 'ram', name: 'Memory', spec: null },
  { slug: 'ssd', name: 'Storage', spec: null },
  { slug: 'psu', name: 'Power supply', spec: null },
]

export const social: SocialLink[] = [
  { platform: 'instagram', label: 'Instagram', url: null },
  { platform: 'tiktok', label: 'TikTok', url: null },
  { platform: 'facebook', label: 'Facebook', url: null },
  { platform: 'discord', label: 'Discord', url: null },
  { platform: 'youtube', label: 'YouTube', url: null },
]
