/**
 * C4: how the branch cards stack (F03). A pure function of scroll progress for any number of cards, used by the page
 * for the texts and by the 3D scene for the pictures, so both always agree.
 */

/** Rest between two moves, compared with the length of one move. */
const HOLD = 0.5
const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const length = (count: number) => count * HOLD + Math.max(0, count - 1)

export type CardState = {
  /** 0 = still below the screen, 1 = in its place. */
  entered: number
  /** 0 = nothing on top of it, 1 = the next card hides it. */
  covered: number
}

export function cardsAt(progress: number, count: number): CardState[] {
  const now = clamp01(progress) * length(count)
  const entered = Array.from({ length: count }, (_, i) => (i === 0 ? 1 : clamp01(now - (i * HOLD + (i - 1)))))
  return entered.map((value, i) => ({ entered: value, covered: entered[i + 1] ?? 0 }))
}

/** Progress in the middle of the rest of card i. */
export const restOf = (i: number, count: number) => (i * (1 + HOLD) + HOLD / 2) / length(count)

/** The card that a visitor would call the current one. */
export const currentCard = (cards: CardState[]) =>
  Math.max(
    0,
    cards.findLastIndex((card) => card.entered > 0.5),
  )

/** Nobody can see a card that is below the screen or completely covered. */
export const isSeen = ({ entered, covered }: CardState) => entered > 0 && covered < 1

export type Pose = { y: number; scale: number; tilt: number; dim: number }
/** Place of a card on a screen of this height: it slides up, then tilts back and gets darker under the next one. */
export function poseOf({ entered, covered }: CardState, screen: number): Pose {
  const left = (1 - entered) ** 1.15
  return {
    y: left * screen - covered * screen * 0.03,
    scale: 1 - covered * 0.1,
    tilt: covered * 0.2,
    dim: 1 - covered * 0.7,
  }
}
