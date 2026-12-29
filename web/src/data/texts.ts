/** Texts of the website that can be changed in the admin panel. The longest length keeps them inside their pictures. */
export const TEXTS = {
  hero: {
    label: 'Start, under “Enter the Core”',
    longest: 90,
    text: 'Gaming PCs and billiard tables in Tabarja, Aqua, Kfarhabab and Zouk.',
  },
  sign: {
    label: 'Next to the big Q',
    longest: 90,
    text: 'Billiards and esports, under one roof.',
  },
  billiards: {
    label: 'Billiards',
    longest: 90,
    text: 'Cues and chalk are at the table. You bring the people.',
  },
  esports: {
    label: 'Esports, after the names of the games',
    longest: 70,
    text: 'Come with a full team, or find one here.',
  },
  exit: {
    label: 'Back outside',
    longest: 80,
    text: 'That was the lounge. The way back leads through the sign.',
  },
  pricing: { label: 'Under the title of the price page', longest: 120, text: 'You pay at the lounge.' },
} as const
export type TextKey = keyof typeof TEXTS
export type Texts = Record<TextKey, string>
export const TEXT_KEYS = Object.keys(TEXTS) as TextKey[]

/** An empty text means the original one. */
export const withDefaults = (own: Partial<Record<TextKey, string>>): Texts =>
  Object.fromEntries(TEXT_KEYS.map((key) => [key, own[key]?.trim() || TEXTS[key].text])) as Texts
