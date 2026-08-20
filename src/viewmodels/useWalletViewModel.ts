import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api, type Kpi, type Paginated } from '../lib/api'
import { toWalletTxVM, type WalletTxDto, type WalletTxVM } from '../models/wallet'
import { usePagedFilters } from './usePagedFilters'
import type { EntityModal } from './types'

export function useWalletViewModel() {
  const filters = usePagedFilters()
  const [modal, setModal] = useState<EntityModal<WalletTxVM>>(null)

  const stats = useQuery({
    queryKey: ['wallet-stats'],
    queryFn: async () =>
      (
        await api.get<{
          totalBalance: Kpi
          credits: Kpi
          debits: Kpi
          wallets: Kpi
          pending: Kpi
        }>('/wallet/stats')
      ).data,
  })

  const list = useQuery({
    queryKey: ['wallet', filters.params],
    queryFn: async () => (await api.get<Paginated<WalletTxDto>>('/wallet/transactions', { params: filters.params })).data,
  })

  return {
    ...filters,
    stats: stats.data,
    rows: (list.data?.data ?? []).map(toWalletTxVM),
    meta: list.data?.meta,
    isLoading: list.isLoading,
    modal,
    openView: (row: WalletTxVM) => setModal({ type: 'view', row }),
    closeModal: () => setModal(null),
  }
}
