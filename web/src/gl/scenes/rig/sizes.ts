/** Sizes that the arrangement needs. Kept apart, so that the page can read them without loading three.js. */

/** Top of the cover above the power supply. */
export const SHROUD = -0.27
/** Circuit board: middle inside the closed PC, and size. From the usual ATX format. */
export const BOARD_AT = [-0.15, 0.078, -0.21] as const
export const BOARD = { width: 0.508, height: 0.61 } as const
/** Place of the processor on the board, from the middle of the board. */
export const SOCKET = [-0.02, 0.122] as const
