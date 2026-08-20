import type { Kpi } from '../lib/api'

export type DashboardMapPoint = {
  id: string
  lat: number
  lng: number
  label?: string
  activity: 'IDLE' | 'ACTIVE_RIDE' | 'FOOD_DELIVERY'
  driver: { name: string; publicId: string }
}

export type DashboardDriver = {
  id: string
  name: string
  publicId: string
  trips: number
  earningsCents: number
}

export type DashboardSummary = {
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
  topRideDrivers: DashboardDriver[]
  topDeliveryDrivers: DashboardDriver[]
  mapPoints: DashboardMapPoint[]
}
