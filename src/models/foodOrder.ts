import { formatDateTime, moneyLabel } from './common'

export type FoodOrderDto = {
  sn: number
  id: string
  publicId: string
  customer: string
  restaurant: string
  itemCount: number
  totalCents: number
  paymentMethod: string
  status: string
  createdAt?: string
}

export type FoodOrderVM = FoodOrderDto & {
  totalLabel: string
  createdLabel: string
}

export function toFoodOrderVM(row: FoodOrderDto): FoodOrderVM {
  return {
    ...row,
    totalLabel: moneyLabel(row.totalCents),
    createdLabel: formatDateTime(row.createdAt),
  }
}
