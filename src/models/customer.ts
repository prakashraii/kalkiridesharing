import { compactErrors, optionalEmail, phoneRule, required, type FieldErrors } from './options'

export type CustomerDto = {
  sn: number
  id: string
  name: string
  publicId: string
  phone: string
  email?: string | null
  status: string
  totalRides: number
  totalOrders: number
  createdAt?: string
}

export type CustomerForm = {
  name: string
  phone: string
  email: string
  status: string
}

export function emptyCustomerForm(): CustomerForm {
  return { name: '', phone: '', email: '', status: 'ACTIVE' }
}

export function toCustomerForm(row: CustomerDto): CustomerForm {
  return {
    name: row.name,
    phone: row.phone,
    email: row.email ?? '',
    status: row.status,
  }
}

export function toCustomerPayload(form: CustomerForm) {
  return {
    name: form.name.trim(),
    phone: form.phone.trim(),
    email: form.email.trim() || undefined,
    status: form.status,
  }
}

export function validateCustomerForm(form: CustomerForm): FieldErrors {
  return compactErrors({
    name: required(form.name, 'Name'),
    phone: phoneRule(form.phone),
    email: optionalEmail(form.email),
  })
}
