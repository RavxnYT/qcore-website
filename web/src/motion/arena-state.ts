import type { ArenaArt } from '@/data/types'

/** Where the visitor is on the way through the games. Changes in every frame, so it is never React state (plan 13.2). */
export const arena = { at: 0 }
/** Which pictures are on the page, in the order of the games. */
export const arenasOnPage = () =>
  [...document.querySelectorAll<HTMLElement>('[data-arena]')].map(({ dataset }) => dataset.arena as ArenaArt)
