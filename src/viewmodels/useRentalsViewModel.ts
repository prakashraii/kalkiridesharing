import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type Kpi, type Paginated } from '../lib/api'
import { toastError, toastSuccess } from '../lib/toast'
import {
  emptyVehicleForm,
  toVehicleForm,
  toVehiclePayload,
  toVehicleVM,
  validateVehicleForm,
  type VehicleDto,
  type VehicleForm,
} from '../models/vehicle'
import type { FieldErrors } from '../models/options'
import { usePagedFilters } from './usePagedFilters'
import type { EntityModal } from './types'

export function useRentalsViewModel() {
  const qc = useQueryClient()
  const filters = usePagedFilters()
  const [modal, setModal] = useState<EntityModal<VehicleDto>>(null)
  const [form, setForm] = useState<VehicleForm>(emptyVehicleForm())
  const [errors, setErrors] = useState<FieldErrors>({})

  const stats = useQuery({
    queryKey: ['rental-stats'],
    queryFn: async () =>
      (
        await api.get<{
          totalVehicles: Kpi
          availableNow: Kpi
          activeRentals: Kpi
          underMaintenance: Kpi
          monthlyRevenue: Kpi
        }>('/rentals/stats')
      ).data,
  })

  const list = useQuery({
    queryKey: ['rentals', filters.params],
    queryFn: async () => (await api.get<Paginated<VehicleDto>>('/rentals/vehicles', { params: filters.params })).data,
  })

  const save = useMutation({
    mutationFn: (payload: ReturnType<typeof toVehiclePayload> & { id?: string }) =>
      payload.id ? api.patch(`/rentals/vehicles/${payload.id}`, payload) : api.post('/rentals/vehicles', payload),
    onSuccess: (_, payload) => {
      qc.invalidateQueries({ queryKey: ['rentals'] })
      qc.invalidateQueries({ queryKey: ['rental-stats'] })
      toastSuccess(payload.id ? 'Vehicle updated' : 'Vehicle added')
      closeModal()
    },
    onError: (err) => toastError(err, 'Could not save vehicle'),
  })

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/rentals/vehicles/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['rentals'] })
      qc.invalidateQueries({ queryKey: ['rental-stats'] })
      toastSuccess('Vehicle deleted')
      closeModal()
    },
    onError: (err) => toastError(err, 'Could not delete vehicle'),
  })

  function closeModal() {
    setModal(null)
    setErrors({})
  }

  function openAdd() {
    setForm(emptyVehicleForm())
    setErrors({})
    setModal({ type: 'add' })
  }

  function openEdit(row: VehicleDto) {
    setForm(toVehicleForm(row))
    setErrors({})
    setModal({ type: 'edit', row })
  }

  function submit() {
    const next = validateVehicleForm(form)
    setErrors(next)
    if (Object.keys(next).length) return
    save.mutate({ ...toVehiclePayload(form), id: modal?.type === 'edit' ? modal.row.id : undefined })
  }

  function confirmDelete() {
    if (modal?.type === 'delete') remove.mutate(modal.row.id)
  }

  return {
    ...filters,
    stats: stats.data,
    rows: (list.data?.data ?? []).map(toVehicleVM),
    meta: list.data?.meta,
    isLoading: list.isLoading,
    modal,
    form,
    errors,
    setForm,
    openAdd,
    openEdit,
    openView: (row: VehicleDto) => setModal({ type: 'view', row }),
    openDelete: (row: VehicleDto) => setModal({ type: 'delete', row }),
    closeModal,
    submit,
    confirmDelete,
    saving: save.isPending,
    deleting: remove.isPending,
  }
}
