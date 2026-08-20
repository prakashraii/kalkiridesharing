export type GeoPoint = { lat: number; lng: number; label: string }

const cache = new Map<string, GeoPoint | null>()
const reverseCache = new Map<string, string | null>()

const KATHMANDU: [number, number] = [27.7172, 85.324]

function nominatimHeaders() {
  return { Accept: 'application/json' }
}

export async function geocode(query: string): Promise<GeoPoint | null> {
  const key = query.trim().toLowerCase()
  if (!key) return null
  if (cache.has(key)) return cache.get(key) ?? null

  const q =
    /kathmandu|nepal/i.test(query) ? query.trim() : `${query.trim()}, Kathmandu, Nepal`
  const url = new URL('https://nominatim.openstreetmap.org/search')
  url.searchParams.set('q', q)
  url.searchParams.set('format', 'json')
  url.searchParams.set('limit', '1')
  url.searchParams.set('addressdetails', '0')

  try {
    const res = await fetch(url.toString(), { headers: nominatimHeaders() })
    if (!res.ok) {
      cache.set(key, null)
      return null
    }
    const rows = (await res.json()) as { lat: string; lon: string; display_name: string }[]
    const first = rows[0]
    const point = first
      ? { lat: Number(first.lat), lng: Number(first.lon), label: first.display_name }
      : null
    cache.set(key, point)
    return point
  } catch {
    cache.set(key, null)
    return null
  }
}

export async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
  const key = `${lat.toFixed(5)},${lng.toFixed(5)}`
  if (reverseCache.has(key)) return reverseCache.get(key) ?? null

  const url = new URL('https://nominatim.openstreetmap.org/reverse')
  url.searchParams.set('lat', String(lat))
  url.searchParams.set('lon', String(lng))
  url.searchParams.set('format', 'json')

  try {
    const res = await fetch(url.toString(), { headers: nominatimHeaders() })
    if (!res.ok) {
      reverseCache.set(key, null)
      return null
    }
    const data = (await res.json()) as { display_name?: string }
    const label = data.display_name ?? null
    reverseCache.set(key, label)
    return label
  } catch {
    reverseCache.set(key, null)
    return null
  }
}

export async function geocodePair(pickup: string, dropoff: string) {
  const [from, to] = await Promise.all([geocode(pickup), geocode(dropoff)])
  return { from, to }
}

export const defaultMapCenter = KATHMANDU
