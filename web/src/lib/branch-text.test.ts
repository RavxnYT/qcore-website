import { expect, it } from 'vitest'
import { stationList } from './branch-text'

it('names what a branch has, and only that', () => {
  expect(stationList({ pc: 24, console: 1, billiards: 6, vip: 0 })).toBe(
    '24 PCs, 1 console, 6 billiard tables',
  )
  expect(stationList({ pc: 1, console: 0, billiards: 1, vip: 2 }, ['pc', 'console', 'billiards'])).toBe(
    '1 PC, 1 billiard table',
  )
  expect(stationList({ pc: 0, console: 0, billiards: 0, vip: 0 })).toBe('')
})
