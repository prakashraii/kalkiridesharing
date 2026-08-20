import { useEffect } from 'react'
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet'
import type { DashboardMapPoint } from '../../models/dashboard'
import { defaultMapCenter } from '../../lib/geocode'
import './leafletIcons'

const activityColor = {
  IDLE: '#22c55e',
  ACTIVE_RIDE: '#3b82f6',
  FOOD_DELIVERY: '#ef4444',
} as const

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap()
  const signature = points.map((p) => p.join(',')).join('|')
  useEffect(() => {
    if (points.length === 0) {
      map.setView(defaultMapCenter, 12)
      return
    }
    if (points.length === 1) {
      map.setView(points[0], 13)
      return
    }
    map.fitBounds(points, { padding: [28, 28], maxZoom: 14 })
  }, [map, signature])
  return null
}

export function LiveActivityMap({ points }: { points: DashboardMapPoint[] }) {
  const coords = points.map((p) => [p.lat, p.lng] as [number, number])
  return (
    <MapContainer key="live-activity" center={defaultMapCenter} zoom={12} scrollWheelZoom className="h-full w-full">
      <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <FitBounds points={coords} />
      {points.map((p) => (
        <CircleMarker
          key={p.id}
          center={[p.lat, p.lng]}
          radius={10}
          pathOptions={{ color: activityColor[p.activity], fillOpacity: 0.7 }}
        >
          <Popup>
            <p className="font-medium">{p.driver.name}</p>
            <p className="text-xs text-slate-500">ID: {p.driver.publicId}</p>
            <p className="text-xs">{p.label ?? p.activity.replaceAll('_', ' ')}</p>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  )
}
