/**
 * The home page story (plan section 7). Order, names, length and colours are defined only here.
 * The HUD, minimap, page background and 3D scenes all read this file.
 */
export type ChapterId = 'c1' | 'c2' | 'c3' | 'c4' | 'c5' | 'c6' | 'c7' | 'c8' | 'c9' | 'c10' | 'c11'

export type Chapter = {
  id: ChapterId
  title: string
  hudLabel: string
  /** Scroll distance in screen heights once the full chapter is built. */
  lengthVh: { desktop: number; mobile: number }
  /**
   * mood: light at the start and at the end of the chapter. 0 = esports green, 1 = billiards lamp.
   * glow: strength of the light behind everything, 1 when it is missing.
   */
  background: { night: string; day: string; mood: readonly [number, number]; glow?: number }
  /** Shown on the home page. The others switch on when their step is built (M3, M4). */
  ready: boolean
}

export const CHAPTERS: readonly Chapter[] = [
  {
    id: 'c1',
    title: 'The Monitor',
    hudLabel: 'Enter',
    lengthVh: { desktop: 250, mobile: 160 },
    background: { night: '#060a07', day: '#eef4ec', mood: [0, 0] },
    ready: true,
  },
  {
    id: 'c2',
    title: 'The Lounge',
    hudLabel: 'Lounge',
    lengthVh: { desktop: 500, mobile: 300 },
    background: { night: '#070b08', day: '#edf3ee', mood: [0, 1] },
    ready: true,
  },
  {
    id: 'c3',
    title: 'Cue and Crosshair',
    hudLabel: 'Play',
    lengthVh: { desktop: 500, mobile: 420 },
    background: { night: '#0b0905', day: '#f6f1e6', mood: [1, 0] },
    ready: true,
  },
  {
    id: 'c4',
    title: 'Four Cores',
    hudLabel: 'Branches',
    lengthVh: { desktop: 400, mobile: 320 },
    background: { night: '#050b09', day: '#e9f3ef', mood: [0, 0] },
    ready: true,
  },
  {
    id: 'c5',
    title: 'The Rig',
    hudLabel: 'Rig',
    lengthVh: { desktop: 350, mobile: 240 },
    background: { night: '#060809', day: '#eceff0', mood: [0, 0], glow: 0.3 },
    ready: true,
  },
  {
    id: 'c6',
    title: 'Choose Your Arena',
    hudLabel: 'Games',
    // Phones swipe sideways instead of scrolling down.
    lengthVh: { desktop: 650, mobile: 100 },
    background: { night: '#080b05', day: '#f1f4e4', mood: [0.15, 0.15] },
    ready: true,
  },
  {
    id: 'c7',
    title: 'The Break',
    hudLabel: 'Break',
    // Longer than planned: the shot, the picture of light and the bracket each need time to be seen.
    lengthVh: { desktop: 480, mobile: 380 },
    background: { night: '#04100a', day: '#e2f0e6', mood: [1, 0], glow: 0.55 },
    ready: true,
  },
  {
    id: 'c8',
    title: 'The Tournament',
    hudLabel: 'Tournament',
    lengthVh: { desktop: 440, mobile: 340 },
    // The lamp above the trophy warms the green light of the bracket.
    background: { night: '#04100a', day: '#e4f2e7', mood: [0, 0.8], glow: 0.7 },
    ready: true,
  },
  {
    id: 'c9',
    title: 'Choose Your Class',
    hudLabel: 'Packages',
    lengthVh: { desktop: 300, mobile: 100 },
    background: { night: '#0a0a06', day: '#f4f3e8', mood: [0.6, 0.6] },
    ready: true,
  },
  {
    id: 'c10',
    title: 'Highlights',
    hudLabel: 'Highlights',
    lengthVh: { desktop: 200, mobile: 160 },
    background: { night: '#070907', day: '#eef2ee', mood: [0, 0] },
    ready: false,
  },
  {
    id: 'c11',
    title: 'The Exit',
    hudLabel: 'Exit',
    // Longer than planned: a text in front of the Q, the flight, and time at the desk.
    lengthVh: { desktop: 380, mobile: 320 },
    background: { night: '#060a07', day: '#eef4ec', mood: [0, 0] },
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
