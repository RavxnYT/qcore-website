// Apart from timeline.ts, so that the page does not load the recording of the break before the 3D.
/** When each text can be read, and the progress in the middle of it for the Tab key. */
export const BREAK_STOPS = [
  { from: -1, to: 0.13 },
  { from: 0.83, to: 2 },
] as const
export const BREAK_PLACES = [0, 0.95] as const
