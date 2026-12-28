import type { BranchArt } from '@/data/types'

/** Which cards are on the page. */
export const cardsOnPage = () =>
  [...document.querySelectorAll<HTMLElement>('[data-card]')].map(({ dataset }) => ({
    art: dataset.art as BranchArt,
    photo: dataset.photo || null,
  }))
/** Place of a tap in screen pixels, until the scene has used it. A plain value, never React state (plan 13.2). */
export const cardTap = { at: null as { x: number; y: number } | null }
/** Corner of a card in pixels, the same as --cut of .branch-card. */
export const cardCut = (width: number) => Math.min(36, Math.max(20, width * 0.024))
