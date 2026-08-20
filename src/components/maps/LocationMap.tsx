import { useEffect, useState } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { defaultMapCenter, geocode, reverseGeocode, type GeoPoint } from '../../lib/geocode'
import { toastError } from '../../lib/toast'
import './leafletIcons'

function ClickToSet({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

function Recenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap()
  useEffect(() => {
    map.setView([lat, lng], Math.max(map.getZoom(), 13))
  }, [map, lat, lng])
  return null
}

export function LocationPicker({
  location,
  onChange,
  height = 220,
}: {
  location: string
  onChange: (location: string) => void
  height?: number
}) {
  const [point, setPoint] = useState<GeoPoint | null>(null)
  const [lookingUp, setLookingUp] = useState(false)

  useEffect(() => {
    if (!location.trim()) {
      setPoint(null)
      return
    }
    let cancelled = false
    geocode(location).then((result) => {
      if (!cancelled) setPoint(result)
    })
    return () => {
      cancelled = true
    }
  }, [location])

  async function handlePick(lat: number, lng: number) {
    setLookingUp(true)
    try {
      const label = (await reverseGeocode(lat, lng)) ?? `${lat.toFixed(5)}, ${lng.toFixed(5)}`
      setPoint({ lat, lng, label })
      onChange(label)
    } catch (err) {
      toastError(err, 'Could not resolve that map location')
    } finally {
      setLookingUp(false)
    }
  }

  return (
    <div>
      <p className="mb-1.5 text-xs text-slate-500">
        {lookingUp ? 'Resolving address…' : 'Click the map to set the location'}
      </p>
      <div className="overflow-hidden rounded-lg border border-slate-200" style={{ height }}>
        <MapContainer key="location-picker" center={point ? [point.lat, point.lng] : defaultMapCenter} zoom={13} scrollWheelZoom className="h-full w-full">
          <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <ClickToSet onPick={handlePick} />
          {point && <Recenter lat={point.lat} lng={point.lng} />}
          {point && (
            <Marker position={[point.lat, point.lng]}>
              <Popup>{point.label}</Popup>
            </Marker>
          )}
        </MapContainer>
      </div>
    </div>
  )
}

export function LocationMap({ location, height = 280 }: { location: string; height?: number }) {
  const [point, setPoint] = useState<GeoPoint | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    geocode(location)
      .then((result) => {
        if (!cancelled) setPoint(result)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [location])

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200" style={{ height }}>
      {loading && <p className="flex h-full items-center justify-center text-sm text-slate-500">Locating…</p>}
      {!loading && point && (
        <MapContainer key={location} center={[point.lat, point.lng]} zoom={14} scrollWheelZoom className="h-full w-full">
          <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={[point.lat, point.lng]}>
            <Popup>{location}</Popup>
          </Marker>
        </MapContainer>
      )}
      {!loading && !point && (
        <p className="flex h-full items-center justify-center text-sm text-slate-500">Could not place this location on the map.</p>
      )}
    </div>
  )
}
