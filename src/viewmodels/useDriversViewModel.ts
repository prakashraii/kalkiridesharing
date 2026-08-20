import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type Paginated } from '../lib/api'
import { toastError, toastSuccess } from '../lib/toast'
import {
  emptyDriverForm,
  toDriverForm,
  toDriverPayload,
  toDriverVM,
  validateDriverForm,
  type DriverDto,
  type DriverForm,
} from '../models/driver'
import type { FieldErrors } from '../models/options'
import { usePagedFilters } from './usePagedFilters'
import type { EntityModal } from './types'

export function useDriversViewModel() {
  const qc = useQueryClient()
  const filters = usePagedFilters()
  const [modal, setModal] = useState<EntityModal<DriverDto>>(null)
  const [form, setForm] = useState<DriverForm>(emptyDriverForm())
  const [errors, setErrors] = useState<FieldErrors>({})

  const list = useQuery({
    queryKey: ['drivers', filters.params],
    queryFn: async () => (await api.get<Paginated<DriverDto>>('/drivers', { params: filters.params })).data,
  })

  const save = useMutation({
    mutationFn: (payload: ReturnType<typeof toDriverPayload> & { id?: string }) =>
      payload.id ? api.patch(`/drivers/${payload.id}`, payload) : api.post('/drivers', payload),
    onSuccess: (_, payload) => {
      qc.invalidateQueries({ queryKey: ['drivers'] })
      toastSuccess(payload.id ? 'Driver updated' : 'Driver added')
      closeModal()
    },
    onError: (err) => toastError(err, 'Could not save driver'),
  })

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/drivers/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['drivers'] })
      toastSuccess('Driver deleted')
      closeModal()
    },
    onError: (err) => toastError(err, 'Could not delete driver'),
  })

  function closeModal() {
    setModal(null)
    setErrors({})
  }

  function openAdd() {
    setForm(emptyDriverForm())
    setErrors({})
    setModal({ type: 'add' })
  }

  function openEdit(row: DriverDto) {
    setForm(toDriverForm(row))
    setErrors({})
    setModal({ type: 'edit', row })
  }

  function submit() {
    const next = validateDriverForm(form)
    setErrors(next)
    if (Object.keys(next).length) return
    save.mutate({ ...toDriverPayload(form), id: modal?.type === 'edit' ? modal.row.id : undefined })
  }

  function confirmDelete() {
    if (modal?.type === 'delete') remove.mutate(modal.row.id)
  }

  return {
    ...filters,
    rows: (list.data?.data ?? []).map(toDriverVM),
    meta: list.data?.meta,
    isLoading: list.isLoading,
    modal,
    form,
    errors,
    setForm,
    openAdd,
    openEdit,
    openView: (row: DriverDto) => setModal({ type: 'view', row }),
    openDelete: (row: DriverDto) => setModal({ type: 'delete', row }),
    closeModal,
    submit,
    confirmDelete,
    saving: save.isPending,
    deleting: remove.isPending,
  }
}
