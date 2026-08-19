import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Bike, Car, Ticket, Users, Wallet } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import { api, type Kpi } from '../lib/api'
import { getRealtimeSocket } from '../lib/socket'
import { formatMoney, formatNumber, timeAgo } from '../lib/cn'
import { StatCard } from '../components/ui/StatCard'

type Summary = {
  kpis: {
    totalRevenue: Kpi
    activeRiders: Kpi
    activeUsers: Kpi
    rentalVehicles: Kpi
    subscriptions: Kpi
  }
  revenueSeries: { label: string; value: number }[]
  rideActivity: { cancelled: number; scheduled: number; inProgress: number; completed: number }
  alerts: { id: string; message: string; createdAt: string }[]
  topRideDrivers: { id: string; name: string; publicId: string; trips: number; earningsCents: number }[]
  topDeliveryDrivers: { id: string; name: string; publicId: string; trips: number; earningsCents: number }[]
  mapPoints: {
    id: string
    lat: number
    lng: number
    label?: string
    activity: 'IDLE' | 'ACTIVE_RIDE' | 'FOOD_DELIVERY'
    driver: { name: string; publicId: string }
  }[]
}

const activityColor = {
  IDLE: '#22c55e',
  ACTIVE_RIDE: '#3b82f6',
  FOOD_DELIVERY: '#ef4444',
}

export function DashboardPage() {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => (await api.get<Summary>('/dashboard/summary?period=today')).data,
  })

  useEffect(() => {
    const socket = getRealtimeSocket()
    const refresh = () => qc.invalidateQueries({ queryKey: ['dashboard'] })
    socket.on('map.updated', refresh)
    socket.on('alert.created', refresh)
    return () => {
      socket.off('map.updated', refresh)
      socket.off('alert.created', refresh)
    }
  }, [qc])

  if (isLoading || !data) {
    return <p className="text-slate-500">Loading dashboard…</p>
  }

  const activityTotal =
    data.rideActivity.cancelled + data.rideActivity.scheduled + data.rideActivity.inProgress + data.rideActivity.completed

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Total Revenue" value={data.kpis.totalRevenue.value} changePct={data.kpis.totalRevenue.changePct} money icon={<Wallet className="size-5" />} />
        <StatCard title="Active Riders" value={data.kpis.activeRiders.value} changePct={data.kpis.activeRiders.changePct} icon={<Bike className="size-5" />} />
        <StatCard title="Active Users" value={data.kpis.activeUsers.value} changePct={data.kpis.activeUsers.changePct} icon={<Users className="size-5" />} />
        <StatCard title="Rental Vehicles" value={data.kpis.rentalVehicles.value} changePct={data.kpis.rentalVehicles.changePct} icon={<Car className="size-5" />} />
        <StatCard title="Subscriptions" value={data.kpis.subscriptions.value} changePct={data.kpis.subscriptions.changePct} icon={<Ticket className="size-5" />} />
      </div>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[1.4fr_1fr_1fr]">
        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Revenue Insights ( Today )</h2>
            <span className="rounded border border-slate-200 px-2 py-1 text-xs">Today</span>
          </div>
          <div className="h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.revenueSeries}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={(v) => `${Math.round(v / 1000)}k`} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatMoney(Number(v))} />
                <Area type="monotone" dataKey="value" stroke="#16a34a" fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Ride Activity</h2>
            <span className="rounded border border-slate-200 px-2 py-1 text-xs">Today</span>
          </div>
          <div className="flex h-[160px] items-center justify-center">
            <div className="relative flex size-36 items-center justify-center rounded-full border-[14px] border-emerald-500" style={{
              borderTopColor: '#ef4444',
              borderRightColor: '#3b82f6',
              borderBottomColor: '#eab308',
              borderLeftColor: '#22c55e',
            }}>
              <div className="text-center">
                <p className="text-lg font-semibold">{formatNumber(activityTotal)}</p>
                <p className="text-[10px] text-slate-500">Rides</p>
              </div>
            </div>
          </div>
          <div className="mt-2 grid grid-cols-4 gap-1 text-center text-[11px]">
            <Legend color="#ef4444" label="Canceled" />
            <Legend color="#3b82f6" label="Scheduled" />
            <Legend color="#eab308" label="InProgress" />
            <Legend color="#22c55e" label="Completed" />
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="mb-3 font-semibold">Alerts</h2>
          <ul className="space-y-2">
            {data.alerts.map((a) => (
              <li key={a.id} className="rounded-lg bg-slate-50 px-3 py-2">
                <p className="text-sm">{a.message}</p>
                <p className="text-[10px] text-slate-400">{timeAgo(a.createdAt)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[1fr_1fr_1.4fr]">
        <DriverList title="Top Rides Drivers" rows={data.topRideDrivers} />
        <DriverList title="Top Delivery Drivers" rows={data.topDeliveryDrivers} />
        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="mb-3 font-semibold">Live Activity map</h2>
          <div className="mb-2 flex gap-3 text-xs">
            <Legend color="#22c55e" label="Idle riders" />
            <Legend color="#3b82f6" label="Active rides" />
            <Legend color="#ef4444" label="Food delivery" />
          </div>
          <div className="h-[250px]">
            <MapContainer center={[27.7, 85.32]} zoom={12} scrollWheelZoom={false}>
              <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {data.mapPoints.map((p) => (
                <CircleMarker key={p.id} center={[p.lat, p.lng]} radius={10} pathOptions={{ color: activityColor[p.activity], fillOpacity: 0.7 }}>
                  <Popup>
                    {p.driver.name} ({p.driver.publicId}) — {p.label ?? p.activity}
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </div>
        </section>
      </div>
    </div>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center justify-center gap-1">
      <span className="size-2.5 rounded-full" style={{ background: color }} />
      {label}
    </div>
  )
}

function DriverList({
  title,
  rows,
}: {
  title: string
  rows: { id: string; name: string; publicId: string; trips: number; earningsCents: number }[]
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold">{title}</h2>
        <span className="rounded border border-slate-200 px-2 py-1 text-xs">Today</span>
      </div>
      <ul className="space-y-3">
        {rows.map((d) => (
          <li key={d.id} className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold">
              {d.name?.slice(0, 1)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{d.name}</p>
              <p className="text-xs text-slate-400">ID : {d.publicId}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold">{formatMoney(d.earningsCents)}</p>
              <p className="text-xs text-slate-400">{d.trips} Trips</p>
            </div>
          </li>
        ))}
        {rows.length === 0 && <p className="text-sm text-slate-400">No trips yet today.</p>}
      </ul>
    </section>
  )
}
