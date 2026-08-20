import { formatDateTime, moneyLabel } from './common'

export type RideDto = {
  sn: number
  id: string
  publicId: string
  driverId?: string
  driver?: string
  rider: string
  route: string
  pickup?: string
  dropoff?: string
  fareCents: number
  status: string
  time: string
}

export type RideVM = RideDto & {
  pickup: string
  dropoff: string
  fareLabel: string
  timeLabel: string
}

export function toRideVM(row: RideDto): RideVM {
  const [pickupFromRoute, dropoffFromRoute] = row.route?.includes('→')
    ? row.route.split('→').map((s) => s.trim())
    : [row.pickup ?? '', row.dropoff ?? '']
  return {
    ...row,
    pickup: row.pickup ?? pickupFromRoute ?? '',
    dropoff: row.dropoff ?? dropoffFromRoute ?? '',
    fareLabel: moneyLabel(row.fareCents),
    timeLabel: formatDateTime(row.time),
  }
}
