'use client'
import { useEffect, useState } from 'react'
import { useNearMe } from '@/stores/near-me'

/** Button that becomes the distance to a branch. The position is asked for only after a tap (plan C4). */
export function NearMe({ name, coordinates }: { name: string; coordinates: { lat: number; lng: number } }) {
  const here = useNearMe((state) => state.here)
  const [label, setLabel] = useState('')
  useEffect(() => {
    if (!here) return
    void import('@/lib/near-me').then(({ distanceKm, distanceLabel }) =>
      setLabel(distanceLabel(distanceKm(here, coordinates))),
    )
  }, [here, coordinates])
  if (label) return <span role="status">{label}</span>
  return (
    <button
      type="button"
      className="btn btn-quiet"
      aria-label={`Near me: distance to ${name}`}
      onClick={() => void import('@/lib/near-me').then(({ locate }) => locate())}
    >
      Near me
    </button>
  )
}
