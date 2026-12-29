import type { Branch } from './types'

/** The small part of a branch that browser code needs to work out whether it is open. */
export const toHours = ({ slug, shortName, hours, specialDays, demo }: Branch) => ({
  slug,
  shortName,
  hours,
  specialDays,
  isDemo: demo.includes('hours'),
})
export type BranchHours = ReturnType<typeof toHours>
