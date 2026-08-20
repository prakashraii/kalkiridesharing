import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type Kpi, type Paginated } from '../lib/api'
import { toastError, toastSuccess } from '../lib/toast'
import {
  emptyRestaurantForm,
  toRestaurantForm,
  toRestaurantPayload,
  toRestaurantVM,
  validateRestaurantForm,
  type RestaurantDto,
  type RestaurantForm,
} from '../models/restaurant'
import type { FieldErrors } from '../models/options'
import { usePagedFilters } from './usePagedFilters'
import type { EntityModal } from './types'

export function useRestaurantsViewModel() {
  const qc = useQueryClient()
  const filters = usePagedFilters()
  const [modal, setModal] = useState<EntityModal<RestaurantDto>>(null)
  const [form, setForm] = useState<RestaurantForm>(emptyRestaurantForm())
  const [errors, setErrors] = useState<FieldErrors>({})

  const stats = useQuery({
    queryKey: ['resto-stats'],
    queryFn: async () =>
      (
        await api.get<{
          totalRestaurants: Kpi
          active: Kpi
          inactive: Kpi
          suspended: Kpi
          earnings: Kpi
        }>('/restaurants/stats')
      ).data,
  })

  const list = useQuery({
    queryKey: ['restaurants', filters.params],
    queryFn: async () => (await api.get<Paginated<RestaurantDto>>('/restaurants', { params: filters.params })).data,
  })

  const save = useMutation({
    mutationFn: (payload: ReturnType<typeof toRestaurantPayload> & { id?: string }) =>
      payload.id ? api.patch(`/restaurants/${payload.id}`, payload) : api.post('/restaurants', payload),
    onSuccess: (_, payload) => {
      qc.invalidateQueries({ queryKey: ['restaurants'] })
      qc.invalidateQueries({ queryKey: ['resto-stats'] })
      toastSuccess(payload.id ? 'Restaurant updated' : 'Restaurant added')
      closeModal()
    },
    onError: (err) => toastError(err, 'Could not save restaurant'),
  })

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/restaurants/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['restaurants'] })
      qc.invalidateQueries({ queryKey: ['resto-stats'] })
      toastSuccess('Restaurant deleted')
      closeModal()
    },
    onError: (err) => toastError(err, 'Could not delete restaurant'),
  })

  function closeModal() {
    setModal(null)
    setErrors({})
  }

  function openAdd() {
    setForm(emptyRestaurantForm())
    setErrors({})
    setModal({ type: 'add' })
  }

  function openEdit(row: RestaurantDto) {
    setForm(toRestaurantForm(row))
    setErrors({})
    setModal({ type: 'edit', row })
  }

  function submit() {
    const next = validateRestaurantForm(form)
    setErrors(next)
    if (Object.keys(next).length) return
    save.mutate({ ...toRestaurantPayload(form), id: modal?.type === 'edit' ? modal.row.id : undefined })
  }

  function confirmDelete() {
    if (modal?.type === 'delete') remove.mutate(modal.row.id)
  }

  return {
    ...filters,
    stats: stats.data,
    rows: (list.data?.data ?? []).map(toRestaurantVM),
    meta: list.data?.meta,
    isLoading: list.isLoading,
    modal,
    form,
    errors,
    setForm,
    openAdd,
    openEdit,
    openView: (row: RestaurantDto) => setModal({ type: 'view', row }),
    openMap: (row: RestaurantDto) => setModal({ type: 'map', row }),
    openDelete: (row: RestaurantDto) => setModal({ type: 'delete', row }),
    closeModal,
    submit,
    confirmDelete,
    saving: save.isPending,
    deleting: remove.isPending,
  }
}
