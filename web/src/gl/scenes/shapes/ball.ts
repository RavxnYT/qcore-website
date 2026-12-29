/** The billiard ball of C3. Its particles (points.ts) and its solid body (s06-shapes.ts) use the same measures. */
export const BALL_RADIUS = 0.43
/** The number field faces the viewer, a little above the middle, like on a real ball. */
export const BALL_FIELD = { x: 0.06, y: 0.1, radius: 0.225 }
/** The two rings of the 8, measured from the middle of the field. */
export const BALL_EIGHT = [
  { y: 0.058, radius: 0.056 },
  { y: -0.056, radius: 0.07 },
]
export const BALL_STROKE = 0.021
