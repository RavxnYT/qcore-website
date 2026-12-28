/**
 * Where each part of The Rig is on the screen, in pixels. The 3D scene writes it in every frame and calls `draw`, so
 * the lines on the page never lag behind the picture. Plain values, never React state (plan 13.2).
 */
export const rigPoints = {
  at: [] as Array<{ x: number; y: number }>,
  draw: null as ((progress: number) => void) | null,
}
