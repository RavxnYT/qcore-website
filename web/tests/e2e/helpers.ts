import { expect, type Page } from '@playwright/test'

/** The transition is over and visitors see the whole page. */
export const pageVisible = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(() => {
        const { clipPath, opacity, pointerEvents } = getComputedStyle(document.getElementById('page')!)
        return { clipPath, opacity, pointerEvents }
      }),
    )
    .toEqual({ clipPath: 'none', opacity: '1', pointerEvents: 'auto' })

/** window.__qcore, see src/gl/test-hook.ts. */
type Hook = {
  scroll: () => { y: number; chapters: Array<{ id: string; progress: number }> }
  level: () => string
  memory: () => { geometries: number; textures: number; programs: number }
  frameStart: () => void
  frameCost: () => { calls: number; triangles: number }
  scenes: () => { mounted: string[]; expected: string[]; prepared: string[] }
  drawnScroll: () => number
  rigPoints: () => Array<{ x: number; y: number }>
  loseContext: () => void
  transition: () => number[]
  programsBuilt: () => number
  unlock: () => void
}

declare global {
  interface Window {
    __qcore: Hook
    keep?: boolean
  }
}
