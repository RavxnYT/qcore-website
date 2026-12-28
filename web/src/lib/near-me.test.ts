import { describe, expect, it } from 'vitest'
import { distanceKm, distanceLabel } from './near-me'

describe('near me', () => {
  it('measures the distance between two places', () => {
    const beirut = { lat: 33.8938, lng: 35.5018 }
    const tabarja = { lat: 34.0261588, lng: 35.6313641 }
    expect(distanceKm(beirut, tabarja)).toBeCloseTo(19, 0)
    expect(distanceKm(tabarja, tabarja)).toBe(0)
  })
  it('does not pretend to be exact', () => {
    expect(distanceLabel(0.4)).toBe('Less than 1 km from you in a straight line')
    expect(distanceLabel(19.02)).toBe('About 19 km from you in a straight line')
  })
})
