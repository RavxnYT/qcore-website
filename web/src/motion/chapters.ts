/**
 * The home page story (plan section 7). Order, names, length and colours are defined only here.
 * The HUD, minimap, page background and 3D scenes all read this file.
 */
export type ChapterId = 'c1' | 'c2' | 'c3' | 'c4' | 'c5' | 'c6' | 'c7' | 'c8' | 'c9' | 'c10' | 'c11'

export type Chapter = {
  id: ChapterId
  title: string
  hudLabel: string
  /**
   * Scroll distance in screen heights once the full chapter is built. A finger throws the page much further than a wheel
   * turns it, so phones need at least as much as computers, or everything rushes past (wish of the owner).
   */
  lengthVh: { desktop: number; mobile: number }
  /**
   * mood: light at the start and at the end of the chapter. 0 = esports green, 1 = billiards lamp.
   * glow: strength of the light behind everything, 1 when it is missing.
   */
  background: { color: string; mood: readonly [number, number]; glow?: number }
  /** Shown on the home page. The others switch on when their step is built (M3, M4). */
  ready: boolean
}

export const CHAPTERS: readonly Chapter[] = [
  {
    id: 'c1',
    title: 'The Monitor',
    hudLabel: 'Enter',
    lengthVh: { desktop: 250, mobile: 230 },
    background: { color: '#060a07', mood: [0, 0] },
    ready: true,
  },
  {
    id: 'c2',
    title: 'The Lounge',
    hudLabel: 'Lounge',
    lengthVh: { desktop: 500, mobile: 500 },
    background: { color: '#070b08', mood: [0, 1] },
    ready: true,
  },
  {
    id: 'c3',
    title: 'Cue and Crosshair',
    hudLabel: 'Play',
    lengthVh: { desktop: 500, mobile: 640 },
    background: { color: '#0b0905', mood: [1, 0] },
    ready: true,
  },
  {
    id: 'c4',
    title: 'Four Cores',
    hudLabel: 'Branches',
    lengthVh: { desktop: 400, mobile: 540 },
    background: { color: '#050b09', mood: [0, 0] },
    ready: true,
  },
  {
    id: 'c5',
    title: 'The Rig',
    hudLabel: 'Rig',
    lengthVh: { desktop: 350, mobile: 400 },
    background: { color: '#060809', mood: [0, 0], glow: 0.3 },
    ready: true,
  },
  {
    id: 'c6',
    title: 'Choose Your Arena',
    hudLabel: 'Games',
    // Phones swipe sideways instead of scrolling down. The section stands still for half a screen, so that nobody rushes
    // past it. From two screens on scrolling would move the games, see motion/arena.ts.
    lengthVh: { desktop: 650, mobile: 150 },
    background: { color: '#080b05', mood: [0.15, 0.15] },
    ready: true,
  },
  {
    id: 'c7',
    title: 'The Break',
    hudLabel: 'Break',
    // Longer than planned: the shot, the picture of light and the bracket each need time to be seen.
    lengthVh: { desktop: 480, mobile: 600 },
    background: { color: '#04100a', mood: [1, 0], glow: 0.55 },
    ready: true,
  },
  {
    id: 'c8',
    title: 'The Tournament',
    hudLabel: 'Tournament',
    lengthVh: { desktop: 440, mobile: 540 },
    // The lamp above the trophy warms the green light of the bracket.
    background: { color: '#04100a', mood: [0, 0.8], glow: 0.7 },
    ready: true,
  },
  {
    id: 'c9',
    title: 'Choose Your Class',
    hudLabel: 'Packages',
    lengthVh: { desktop: 300, mobile: 100 },
    background: { color: '#0a0a06', mood: [0.6, 0.6] },
    ready: true,
  },
  {
    id: 'c10',
    title: 'Highlights',
    hudLabel: 'Highlights',
    lengthVh: { desktop: 200, mobile: 160 },
    background: { color: '#070907', mood: [0, 0] },
    ready: false,
  },
  {
    id: 'c11',
    title: 'The Exit',
    hudLabel: 'Exit',
    // Longer than planned: a text in front of the Q, the flight, and time at the desk.
    lengthVh: { desktop: 380, mobile: 500 },
    background: { color: '#060a07', mood: [0, 0] },
    ready: true,
  },
]

export const READY_CHAPTERS = CHAPTERS.filter((chapter) => chapter.ready)
export const chapterById = (id: ChapterId) => CHAPTERS.find((chapter) => chapter.id === id)!
/** Style values read by .chapter-pinned in globals.css. */
export const chapterLength = (id: ChapterId) => {
  const { desktop, mobile } = chapterById(id).lengthVh
  return { '--length-desktop': desktop, '--length-mobile': mobile } as Record<string, number>
}
export const isChapterId = (value: string | null): value is ChapterId =>
  CHAPTERS.some((chapter) => chapter.id === value)
