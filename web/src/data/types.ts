export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6 // 0 = Sunday

/** Times are "HH:MM" in Beirut. closes <= opens means the branch closes the next day. */
export type DayHours = { opens: string; closes: string } | { closed: true }
export type WeekHours = Record<Weekday, DayHours>

/** A single date with other hours, for example New Year's Eve. */
export type SpecialDay = { date: string; hours: DayHours; note: string }

export type StationKind = 'pc' | 'console' | 'billiards' | 'vip'

/** Drawn picture of a branch, used until there is a real photo. */
export const BRANCH_ART = ['road', 'water', 'hills', 'street'] as const
export type BranchArt = (typeof BRANCH_ART)[number]

export type Branch = {
  slug: string
  name: string
  shortName: string
  area: string
  address: string
  phone: string // digits with country code, for tel: and wa.me
  phoneLabel: string
  coordinates: { lat: number; lng: number } | null
  mapsUrl: string
  art: BranchArt
  /** Real photo of this branch, for example /photos/tabarja.webp. It replaces the drawn picture everywhere. */
  photo: string | null
  hours: WeekHours
  /** From yesterday on, the earliest first. */
  specialDays: SpecialDay[]
  counts: Record<StationKind, number>
  gameSlugs: string[]
  /** Field groups still using demo values. Emptied from the admin panel. */
  demo: Array<'hours' | 'counts' | 'games' | 'address' | 'phone'>
}

/** A part of the gaming PC in C5. spec is null until the owner confirms what is really built in. */
export type RigPart = {
  slug: 'case' | 'board' | 'cpu' | 'cooler' | 'gpu' | 'ram' | 'ssd' | 'psu'
  name: string
  spec: string | null
}

/** Drawn environment of a game in C6, see gl/shaders/arena-scenes.ts. Original pictures, no publisher artwork. */
export const ARENA_ART = ['sand', 'river', 'magic', 'storm', 'field'] as const
export type ArenaArt = (typeof ARENA_ART)[number]

export type Game = { slug: string; name: string; genre: string; format: string; hue: number; art: ArenaArt }

export type Package = {
  slug: string
  className: string
  tagline: string
  kind: 'pc' | 'console' | 'billiards' | 'mixed'
  priceCents: number
  minutes: number
  features: string[]
  isDemo: boolean
}

/** One match, with the names of the teams. null is a team that is not known yet. */
export type BracketMatch = {
  id: number
  group: number
  round: number
  number: number
  a: string | null
  b: string | null
  scoreA: number | null
  scoreB: number | null
  winner: 'a' | 'b' | null
  status: 'locked' | 'waiting' | 'ready' | 'running' | 'completed'
}

export type Tournament = {
  slug: string
  title: string
  gameSlug: string | null
  discipline: 'esports' | 'billiards'
  branchSlug: string
  startsAt: string
  format: string
  teamSize: number
  capacity: number
  registered: number
  prizes: Array<{ place: string; amountCents: number }>
  /** The drawn bracket. Empty as long as nothing is drawn. */
  matches: BracketMatch[]
  status: 'announced' | 'registration_open' | 'registration_closed' | 'live' | 'completed'
  isDemo: boolean
}

export const SOCIAL_PLATFORMS = ['instagram', 'tiktok', 'facebook', 'discord', 'youtube'] as const
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]
/** url is null until the owner sends the link; the button then says "coming soon". */
export type SocialLink = { platform: SocialPlatform; label: string; url: string | null }

/** A short message on every page. */
export type Announcement = { text: string; link: string }

export type MenuGroup = {
  name: string
  items: Array<{ name: string; priceCents: number; available: boolean; isDemo: boolean }>
}
