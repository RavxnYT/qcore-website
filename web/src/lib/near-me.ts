import { showToast } from '@/stores/toast'
import { useNearMe } from '@/stores/near-me'

type Place = { lat: number; lng: number }

/** Distance in a straight line, in kilometres. */
export function distanceKm(a: Place, b: Place) {
  const rad = Math.PI / 180
  const half = (value: number) => Math.sin(value / 2) ** 2
  const h =
    half((b.lat - a.lat) * rad) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * half((b.lng - a.lng) * rad)
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}
export const distanceLabel = (km: number) =>
  `${km < 1 ? 'Less than 1 km' : `About ${Math.round(km)} km`} from you in a straight line`

/** Asks the browser for the position. It stays on the device and is never sent anywhere. */
export function locate() {
  if (!navigator.geolocation) return showToast('Your browser cannot tell us where you are.')
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => useNearMe.setState({ here: { lat: coords.latitude, lng: coords.longitude } }),
    (error) =>
      showToast(
        error.code === error.PERMISSION_DENIED
          ? 'Your browser did not share your location.'
          : 'We could not find your location. Please try again.',
      ),
    { maximumAge: 300_000, timeout: 10_000 },
  )
}
