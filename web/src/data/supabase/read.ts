import { z } from 'zod'
import {
  type Announcement,
  ARENA_ART,
  BRANCH_ART,
  type BracketMatch,
  type Branch,
  type DayHours,
  type Game,
  type MenuGroup,
  type Package,
  type RigPart,
  type SocialLink,
  type Tournament,
  type WeekHours,
} from '../types'
import { TEXT_KEYS, withDefaults } from '../texts'

/** Reads all lines of a public view. The website asks Supabase, the tests ask a database inside the test. */
export type ReadView = (view: string) => Promise<unknown[]>

const count = z.coerce.number().int().nonnegative()
/** "12:00:00" from the database, "12:00" everywhere else. */
const time = z.string().transform((value) => value.slice(0, 5))
/** A match as the database keeps it. The admin panel reads the same columns from the table. */
export const matchRow = z.object({
  engine_match_id: z.number(),
  group_no: z.number(),
  round: z.number(),
  number: z.number(),
  team_a: z.string().nullable(),
  team_b: z.string().nullable(),
  score_a: z.number().nullable(),
  score_b: z.number().nullable(),
  winner: z.string().nullable(),
  status: z.enum(['locked', 'waiting', 'ready', 'running', 'completed']),
})
export const toBracketMatch = (
  line: z.infer<typeof matchRow>,
  nameOf: (id: string) => string,
): BracketMatch => ({
  id: line.engine_match_id,
  group: line.group_no,
  round: line.round,
  number: line.number,
  a: line.team_a && nameOf(line.team_a),
  b: line.team_b && nameOf(line.team_b),
  scoreA: line.score_a,
  scoreB: line.score_b,
  winner: line.winner === null ? null : line.winner === line.team_a ? 'a' : 'b',
  status: line.status,
})
/** Every view with exactly the columns that are used. Anything unexpected stops here and not in the middle of a page. */
const VIEWS = {
  public_branches: z.object({
    id: z.string(),
    slug: z.string(),
    name: z.string(),
    short_name: z.string(),
    area: z.string(),
    address: z.string(),
    lat: z.number().nullable(),
    lng: z.number().nullable(),
    phone: z.string(),
    phone_label: z.string(),
    maps_url: z.string(),
    art: z.enum(BRANCH_ART),
    photo: z.string().nullable(),
    pc_count: count,
    console_count: count,
    table_count: count,
    vip_count: count,
    sort: z.number(),
    demo: z.array(z.enum(['hours', 'counts', 'games', 'address', 'phone'])),
  }),
  public_branch_hours: z.object({
    branch_id: z.string(),
    weekday: z.number().int().min(0).max(6),
    opens: time.nullable(),
    closes: time.nullable(),
    closed: z.boolean(),
  }),
  public_branch_special_days: z.object({
    branch_id: z.string(),
    date: z.string(),
    opens: time.nullable(),
    closes: time.nullable(),
    closed: z.boolean(),
    note: z.string(),
  }),
  public_games: z.object({
    id: z.string(),
    slug: z.string(),
    name: z.string(),
    genre: z.string(),
    format: z.string(),
    environment: z.enum(ARENA_ART),
    accent: z.number(),
    sort: z.number(),
  }),
  public_branch_games: z.object({ branch_id: z.string(), game_id: z.string() }),
  public_packages: z.object({
    slug: z.string(),
    class_name: z.string(),
    tagline: z.string(),
    kind: z.enum(['pc', 'console', 'billiards', 'mixed']),
    price_cents: count,
    minutes: count,
    features: z.array(z.string()),
    sort: z.number(),
    is_demo: z.boolean(),
  }),
  public_tournaments: z.object({
    id: z.string(),
    slug: z.string(),
    title: z.string(),
    discipline: z.enum(['esports', 'billiards']),
    game_id: z.string().nullable(),
    branch_id: z.string(),
    format: z.string(),
    team_size: count,
    capacity: count,
    registered: count,
    status: z.enum([
      'published',
      'registration_open',
      'registration_closed',
      'check_in',
      'live',
      'completed',
      'archived',
    ]),
    starts_at: z.coerce.date(),
    is_demo: z.boolean(),
  }),
  public_tournament_prizes: z.object({
    tournament_id: z.string(),
    place: count,
    amount_cents: count,
    label: z.string(),
  }),
  public_menu_categories: z.object({ id: z.string(), name: z.string(), sort: z.number() }),
  public_menu_items: z.object({
    category_id: z.string(),
    name: z.string(),
    price_cents: count,
    available: z.boolean(),
    sort: z.number(),
    is_demo: z.boolean(),
  }),
  public_teams: z.object({ id: z.string(), name: z.string() }),
  public_matches: matchRow.extend({ tournament_id: z.string() }),
  public_site_content: z.object({ key: z.string(), value: z.unknown() }),
}
type Views = typeof VIEWS

const CONTENT = {
  rig_parts: z.array(
    z.object({
      slug: z.enum(['case', 'board', 'cpu', 'cooler', 'gpu', 'ram', 'ssd', 'psu']),
      name: z.string(),
      spec: z.string().nullable(),
    }),
  ) satisfies z.ZodType<RigPart[]>,
  social: z.array(
    z.object({
      platform: z.enum(['instagram', 'tiktok', 'facebook', 'discord', 'youtube']),
      label: z.string(),
      url: z.url({ protocol: /^https$/ }).nullable(),
    }),
  ) satisfies z.ZodType<SocialLink[]>,
  texts: z.partialRecord(z.enum(TEXT_KEYS), z.string()),
  announcement: z.object({ text: z.string(), link: z.string(), active: z.boolean() }),
}

/** What visitors may know about the state of a tournament. */
const STATUS: Record<z.infer<Views['public_tournaments']>['status'], Tournament['status']> = {
  published: 'announced',
  registration_open: 'registration_open',
  registration_closed: 'registration_closed',
  check_in: 'registration_closed',
  live: 'live',
  completed: 'completed',
  archived: 'completed',
}
const CLOSED: DayHours = { closed: true }
const hoursOf = (line: { opens: string | null; closes: string | null; closed: boolean }): DayHours =>
  !line.closed && line.opens && line.closes ? { opens: line.opens, closes: line.closes } : CLOSED
const bySort = (a: { sort: number }, b: { sort: number }) => a.sort - b.sort

/** The same functions as the demo data, filled from the database. */
export function databaseSource(read: ReadView) {
  const rows = async <Name extends keyof Views>(view: Name) =>
    z.array(VIEWS[view]).parse(await read(view)) as z.infer<Views[Name]>[]
  const content = async <Key extends keyof typeof CONTENT>(key: Key) => {
    const line = (await rows('public_site_content')).find((entry) => entry.key === key)
    return (line ? CONTENT[key].parse(line.value) : null) as z.infer<(typeof CONTENT)[Key]> | null
  }

  async function getBranches(): Promise<Branch[]> {
    const [branches, hours, special, games, links] = await Promise.all([
      rows('public_branches'),
      rows('public_branch_hours'),
      rows('public_branch_special_days'),
      rows('public_games'),
      rows('public_branch_games'),
    ])
    games.sort(bySort)
    return branches.sort(bySort).map((branch) => {
      const day = (weekday: number): DayHours => {
        const line = hours.find((entry) => entry.branch_id === branch.id && entry.weekday === weekday)
        return line ? hoursOf(line) : CLOSED
      }
      const own = new Set(links.filter((link) => link.branch_id === branch.id).map((link) => link.game_id))
      return {
        slug: branch.slug,
        name: branch.name,
        shortName: branch.short_name,
        area: branch.area,
        address: branch.address,
        phone: branch.phone,
        phoneLabel: branch.phone_label,
        coordinates: branch.lat === null || branch.lng === null ? null : { lat: branch.lat, lng: branch.lng },
        mapsUrl: branch.maps_url,
        art: branch.art,
        photo: branch.photo,
        hours: Object.fromEntries(
          [0, 1, 2, 3, 4, 5, 6].map((weekday) => [weekday, day(weekday)]),
        ) as WeekHours,
        specialDays: special
          .filter((line) => line.branch_id === branch.id)
          .sort((a, b) => a.date.localeCompare(b.date))
          .map((line) => ({ date: line.date, hours: hoursOf(line), note: line.note })),
        counts: {
          pc: branch.pc_count,
          console: branch.console_count,
          billiards: branch.table_count,
          vip: branch.vip_count,
        },
        gameSlugs: games.filter((game) => own.has(game.id)).map((game) => game.slug),
        demo: branch.demo,
      }
    })
  }
  async function getGames(): Promise<Game[]> {
    return (await rows('public_games'))
      .sort(bySort)
      .map(({ slug, name, genre, format, accent, environment }) => ({
        slug,
        name,
        genre,
        format,
        hue: accent,
        art: environment,
      }))
  }
  async function getPackages(): Promise<Package[]> {
    return (await rows('public_packages')).sort(bySort).map((line) => ({
      slug: line.slug,
      className: line.class_name,
      tagline: line.tagline,
      kind: line.kind,
      priceCents: line.price_cents,
      minutes: line.minutes,
      features: line.features,
      isDemo: line.is_demo,
    }))
  }
  async function getTournaments(): Promise<Tournament[]> {
    const [tournaments, prizes, matches, teams, games, branches] = await Promise.all([
      rows('public_tournaments'),
      rows('public_tournament_prizes'),
      rows('public_matches'),
      rows('public_teams'),
      rows('public_games'),
      rows('public_branches'),
    ])
    return tournaments
      .filter(({ status }) => status !== 'archived')
      .sort((a, b) => a.starts_at.getTime() - b.starts_at.getTime())
      .map((line) => ({
        slug: line.slug,
        title: line.title,
        gameSlug: games.find(({ id }) => id === line.game_id)?.slug ?? null,
        discipline: line.discipline,
        branchSlug: branches.find(({ id }) => id === line.branch_id)?.slug ?? '',
        startsAt: line.starts_at.toISOString(),
        format: line.format,
        teamSize: line.team_size,
        capacity: line.capacity,
        registered: line.registered,
        prizes: prizes
          .filter((prize) => prize.tournament_id === line.id)
          .sort((a, b) => a.place - b.place)
          .map((prize) => ({ place: prize.label, amountCents: prize.amount_cents })),
        matches: matches
          .filter((match) => match.tournament_id === line.id)
          .map((match) => toBracketMatch(match, (id) => teams.find((team) => team.id === id)?.name ?? '')),
        status: STATUS[line.status],
        isDemo: line.is_demo,
      }))
  }
  async function getAnnouncement(): Promise<Announcement | null> {
    const line = await content('announcement')
    return line?.active && line.text ? { text: line.text, link: line.link } : null
  }
  async function getMenu(): Promise<MenuGroup[]> {
    const [groups, items] = await Promise.all([rows('public_menu_categories'), rows('public_menu_items')])
    return groups
      .sort(bySort)
      .map((group) => ({
        name: group.name,
        items: items
          .filter((item) => item.category_id === group.id)
          .sort(bySort)
          .map(({ name, price_cents, available, is_demo }) => ({
            name,
            priceCents: price_cents,
            available,
            isDemo: is_demo,
          })),
      }))
      .filter((group) => group.items.length > 0)
  }
  return {
    getBranches,
    getGames,
    getPackages,
    getTournaments,
    getRigParts: async () => (await content('rig_parts')) ?? [],
    getSocialLinks: async () => (await content('social')) ?? [],
    getTexts: async () => withDefaults((await content('texts')) ?? {}),
    getAnnouncement,
    getMenu,
  }
}
export type DataSource = ReturnType<typeof databaseSource>
