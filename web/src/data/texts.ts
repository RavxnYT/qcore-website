/** Texts of the website that can be changed in the admin panel. The longest length keeps them inside their pictures. */
export const TEXTS = {
  hero: {
    label: 'Start, under “Enter the Core”',
    longest: 90,
    text: 'Esports and billiards. Four lounges across Keserwan.',
  },
  sign: {
    label: 'Next to the big Q',
    longest: 90,
    text: 'Two ways to play: under the lamp or behind the screen.',
  },
  billiards: {
    label: 'Billiards',
    longest: 90,
    text: 'Rack them up. Cues and chalk are waiting for you.',
  },
  esports: {
    label: 'Esports, after the names of the games',
    longest: 70,
    text: 'Bring your own squad or find one here.',
  },
  exit: {
    label: 'Last door',
    longest: 80,
    text: 'You came in through a screen. This is the way back.',
  },
  pricing: { label: 'Under the title of the price page', longest: 120, text: 'You pay at the lounge.' },
} as const
export type TextKey = keyof typeof TEXTS
export type Texts = Record<TextKey, string>
export const TEXT_KEYS = Object.keys(TEXTS) as TextKey[]

/** An empty text means the original one. */
export const withDefaults = (own: Partial<Record<TextKey, string>>): Texts =>
  Object.fromEntries(TEXT_KEYS.map((key) => [key, own[key]?.trim() || TEXTS[key].text])) as Texts
