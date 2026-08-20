import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type Kpi, type Paginated } from '../lib/api'
import { toastError, toastInfo, toastSuccess } from '../lib/toast'
import { toFoodOrderVM, type FoodOrderDto, type FoodOrderVM } from '../models/foodOrder'
import { usePagedFilters } from './usePagedFilters'
import type { EntityModal } from './types'

export function useFoodOrdersViewModel() {
  const qc = useQueryClient()
  const filters = usePagedFilters()
  const [modal, setModal] = useState<EntityModal<FoodOrderVM>>(null)
  const [statusDraft, setStatusDraft] = useState('')

  const stats = useQuery({
    queryKey: ['food-stats'],
    queryFn: async () =>
      (
        await api.get<{
          totalOrdersToday: Kpi
          inProgress: Kpi
          delivered: Kpi
          cancelled: Kpi
          revenue: Kpi
        }>('/food/stats')
      ).data,
  })

  const list = useQuery({
    queryKey: ['food', filters.params],
    queryFn: async () => (await api.get<Paginated<FoodOrderDto>>('/food/orders', { params: filters.params })).data,
  })

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.patch(`/food/orders/${id}`, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['food'] })
      qc.invalidateQueries({ queryKey: ['food-stats'] })
      toastSuccess('Order status updated')
      closeModal()
    },
    onError: (err) => toastError(err, 'Could not update order status'),
  })

  function closeModal() {
    setModal(null)
  }

  function openView(row: FoodOrderVM) {
    setStatusDraft(row.status)
    setModal({ type: 'view', row })
  }

  function saveStatus() {
    if (modal?.type !== 'view') return
    if (!statusDraft || statusDraft === modal.row.status) {
      toastInfo('No status change to save')
      return
    }
    updateStatus.mutate({ id: modal.row.id, status: statusDraft })
  }

  return {
    ...filters,
    stats: stats.data,
    rows: (list.data?.data ?? []).map(toFoodOrderVM),
    meta: list.data?.meta,
    isLoading: list.isLoading,
    modal,
    statusDraft,
    setStatusDraft,
    openView,
    closeModal,
    saveStatus,
    saving: updateStatus.isPending,
  }
}
