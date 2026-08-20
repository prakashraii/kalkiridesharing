import { formatDate, moneyLabel } from './common'
import { compactErrors, required, type FieldErrors } from './options'

export type RestaurantDto = {
  sn: number
  id: string
  name: string
  location: string
  menuItemCount: number
  orderCount: number
  earningCents: number
  joinedAt: string
  status: string
}

export type RestaurantVM = RestaurantDto & {
  earningLabel: string
  joinedLabel: string
}

export type RestaurantForm = {
  name: string
  location: string
  menuItemCount: string
  status: string
}

export function toRestaurantVM(row: RestaurantDto): RestaurantVM {
  return {
    ...row,
    earningLabel: moneyLabel(row.earningCents),
    joinedLabel: formatDate(row.joinedAt),
  }
}

export function emptyRestaurantForm(): RestaurantForm {
  return { name: '', location: '', menuItemCount: '0', status: 'ACTIVE' }
}

export function toRestaurantForm(row: RestaurantDto): RestaurantForm {
  return {
    name: row.name,
    location: row.location,
    menuItemCount: String(row.menuItemCount),
    status: row.status,
  }
}

export function toRestaurantPayload(form: RestaurantForm) {
  return {
    name: form.name.trim(),
    location: form.location.trim(),
    menuItemCount: Math.max(0, Number(form.menuItemCount) || 0),
    status: form.status,
  }
}

export function validateRestaurantForm(form: RestaurantForm): FieldErrors {
  const items = Number(form.menuItemCount)
  return compactErrors({
    name: required(form.name, 'Name'),
    location: required(form.location, 'Location'),
    menuItemCount: !Number.isFinite(items) || items < 0 ? 'Enter a valid menu item count' : undefined,
  })
}
