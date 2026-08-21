import { formatDateTime, moneyLabel } from './common'

export type BookOrderDto = {
  sn: number
  id: string
  publicId: string
  customer: string
  book: string
  quantity: number
  totalCents: number
  paymentMethod: string
  status: string
  createdAt?: string
}

export type BookOrderVM = BookOrderDto & {
  totalLabel: string
  createdLabel: string
}

export function toBookOrderVM(row: BookOrderDto): BookOrderVM {
  return {
    ...row,
    totalLabel: moneyLabel(row.totalCents),
    createdLabel: formatDateTime(row.createdAt),
  }
}
