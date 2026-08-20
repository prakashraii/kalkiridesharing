import { formatMoney } from '../lib/cn'
import type { Kpi } from '../lib/api'

export type { Kpi }

export function centsToNprInput(cents: number) {
  return Math.round(cents / 100)
}

export function nprInputToCents(npr: number | string) {
  const value = typeof npr === 'string' ? Number(npr) : npr
  if (!Number.isFinite(value) || value < 0) return 0
  return Math.round(value * 100)
}

export function moneyLabel(cents: number) {
  return formatMoney(cents)
}

export function formatDateTime(value?: string | Date | null) {
  if (!value) return '—'
  return new Date(value).toLocaleString()
}

export function formatDate(value?: string | Date | null) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString()
}
