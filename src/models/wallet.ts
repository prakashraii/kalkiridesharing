import { formatDateTime, moneyLabel } from './common'

export type WalletTxDto = {
  sn: number
  id: string
  owner: string
  ownerType: string
  type: string
  amountCents: number
  reference?: string
  status: string
  createdAt: string
}

export type WalletTxVM = WalletTxDto & {
  amountLabel: string
  createdLabel: string
}

export function toWalletTxVM(row: WalletTxDto): WalletTxVM {
  return {
    ...row,
    amountLabel: moneyLabel(row.amountCents),
    createdLabel: formatDateTime(row.createdAt),
  }
}
