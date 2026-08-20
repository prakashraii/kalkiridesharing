import { useEffect, useState } from 'react'
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet'
import { geocodePair, type GeoPoint } from '../../lib/geocode'
import { toastError } from '../../lib/toast'
import { Modal } from '../ui/Actions'
import './leafletIcons'

function FitRoute({ from, to }: { from: GeoPoint; to: GeoPoint }) {
  const map = useMap()
  useEffect(() => {
    map.fitBounds(
      [
        [from.lat, from.lng],
        [to.lat, to.lng],
      ],
      { padding: [40, 40], maxZoom: 14 },
    )
  }, [map, from, to])
  return null
}

export function RideRouteMap({
  open,
  pickup,
  dropoff,
  rider,
  driver,
  onClose,
}: {
  open: boolean
  pickup: string
  dropoff: string
  rider?: string
  driver?: string
  onClose: () => void
}) {
  const [points, setPoints] = useState<{ from: GeoPoint; to: GeoPoint } | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) {
      setPoints(null)
      return
    }
    let cancelled = false
    setLoading(true)
    geocodePair(pickup, dropoff)
      .then(({ from, to }) => {
        if (cancelled) return
        if (!from || !to) {
          toastError(new Error('Could not locate pickup or dropoff on the map'), 'Could not locate this route')
          setPoints(null)
          return
        }
        setPoints({ from, to })
      })
      .catch((err) => {
        if (!cancelled) toastError(err, 'Could not load the route map')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [open, pickup, dropoff])

  return (
    <Modal open={open} title="Ride route" onClose={onClose} size="lg">
      <p className="mb-3 text-sm text-slate-600">
        {pickup} → {dropoff}
        {rider ? ` · Rider: ${rider}` : ''}
        {driver ? ` · Driver: ${driver}` : ''}
      </p>
      <div className="h-[360px] overflow-hidden rounded-lg border border-slate-200">
        {loading && <p className="flex h-full items-center justify-center text-sm text-slate-500">Locating route…</p>}
        {!loading && points && (
          <MapContainer key={`${pickup}-${dropoff}`} center={[points.from.lat, points.from.lng]} zoom={13} scrollWheelZoom className="h-full w-full">
            <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <FitRoute from={points.from} to={points.to} />
            <Marker position={[points.from.lat, points.from.lng]}>
              <Popup>Pickup: {pickup}</Popup>
            </Marker>
            <Marker position={[points.to.lat, points.to.lng]}>
              <Popup>Dropoff: {dropoff}</Popup>
            </Marker>
            <Polyline
              positions={[
                [points.from.lat, points.from.lng],
                [points.to.lat, points.to.lng],
              ]}
              pathOptions={{ color: '#2563eb', weight: 4 }}
            />
          </MapContainer>
        )}
        {!loading && !points && (
          <p className="flex h-full items-center justify-center text-sm text-slate-500">Map unavailable for this route.</p>
        )}
      </div>
    </Modal>
  )
}
