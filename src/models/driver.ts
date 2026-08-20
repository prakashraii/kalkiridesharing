import { moneyLabel } from './common'
import { compactErrors, optionalEmail, phoneRule, required, type FieldErrors } from './options'

export type DriverDto = {
  sn: number
  id: string
  name: string
  publicId: string
  phone: string
  email?: string | null
  vehicleType: string
  totalRides: number
  totalDeliveries: number
  earningsCents: number
  status: string
}

export type DriverVM = DriverDto & { earningsLabel: string }

export type DriverForm = {
  name: string
  phone: string
  email: string
  vehicleType: string
  status: string
}

export function toDriverVM(row: DriverDto): DriverVM {
  return { ...row, earningsLabel: moneyLabel(row.earningsCents) }
}

export function emptyDriverForm(): DriverForm {
  return { name: '', phone: '', email: '', vehicleType: 'Car', status: 'ACTIVE' }
}

export function toDriverForm(row: DriverDto): DriverForm {
  return {
    name: row.name,
    phone: row.phone,
    email: row.email ?? '',
    vehicleType: row.vehicleType,
    status: row.status,
  }
}

export function toDriverPayload(form: DriverForm) {
  return {
    name: form.name.trim(),
    phone: form.phone.trim(),
    email: form.email.trim() || undefined,
    vehicleType: form.vehicleType,
    status: form.status,
  }
}

export function validateDriverForm(form: DriverForm): FieldErrors {
  return compactErrors({
    name: required(form.name, 'Name'),
    phone: phoneRule(form.phone),
    email: optionalEmail(form.email),
    vehicleType: required(form.vehicleType, 'Vehicle type'),
  })
}
