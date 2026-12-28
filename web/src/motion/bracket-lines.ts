/**
 * The lines of light from C7 land in the bracket of the tournament chapter. Until they arrive, the drawn lines there
 * wait unseen ('wait'), then they take over at exactly the same place ('here'). null: the drawing is on its own, for
 * example without 3D or on phones, where both stand below each other. See `[data-lines]` in globals.css.
 */
let section: HTMLElement | null = null
let shown: 'wait' | 'here' | null | undefined

export function bracketLines(state: 'wait' | 'here' | null) {
  if (!section?.isConnected) {
    section = document.getElementById('c8')
    shown = undefined
  }
  if (!section || state === shown) return
  shown = state
  if (state) section.dataset.lines = state
  else delete section.dataset.lines
}
/** The first line colour of that bracket: green for esports, amber for billiards. */
export const isLampBracket = () => !!document.querySelector('#c8 [data-ink="lamp"]')
