import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type Kpi, type Paginated } from '../lib/api'
import { toastError, toastInfo, toastSuccess } from '../lib/toast'
import { toRideVM, type RideDto, type RideVM } from '../models/ride'
import { usePagedFilters } from './usePagedFilters'
import type { EntityModal } from './types'

export function useRidesViewModel() {
  const qc = useQueryClient()
  const filters = usePagedFilters()
  const [modal, setModal] = useState<EntityModal<RideVM>>(null)
  const [statusDraft, setStatusDraft] = useState('')

  const stats = useQuery({
    queryKey: ['rides-stats'],
    queryFn: async () =>
      (
        await api.get<{
          totalRidesToday: Kpi
          completed: Kpi
          ongoing: Kpi
          scheduled: Kpi
          cancelled: Kpi
        }>('/rides/stats')
      ).data,
  })

  const list = useQuery({
    queryKey: ['rides', filters.params],
    queryFn: async () => (await api.get<Paginated<RideDto>>('/rides', { params: filters.params })).data,
  })

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.patch(`/rides/${id}`, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['rides'] })
      qc.invalidateQueries({ queryKey: ['rides-stats'] })
      toastSuccess('Ride status updated')
      closeModal()
    },
    onError: (err) => toastError(err, 'Could not update ride status'),
  })

  function closeModal() {
    setModal(null)
  }

  function openView(row: RideVM) {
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
    rows: (list.data?.data ?? []).map(toRideVM),
    meta: list.data?.meta,
    isLoading: list.isLoading,
    modal,
    statusDraft,
    setStatusDraft,
    openView,
    openMap: (row: RideVM) => setModal({ type: 'map', row }),
    closeModal,
    saveStatus,
    saving: updateStatus.isPending,
  }
}
