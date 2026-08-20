import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type Paginated } from '../lib/api'
import { toastError, toastSuccess } from '../lib/toast'
import {
  emptyCustomerForm,
  toCustomerForm,
  toCustomerPayload,
  validateCustomerForm,
  type CustomerDto,
  type CustomerForm,
} from '../models/customer'
import type { FieldErrors } from '../models/options'
import { usePagedFilters } from './usePagedFilters'
import type { EntityModal } from './types'

export function useCustomersViewModel() {
  const qc = useQueryClient()
  const filters = usePagedFilters()
  const [modal, setModal] = useState<EntityModal<CustomerDto>>(null)
  const [form, setForm] = useState<CustomerForm>(emptyCustomerForm())
  const [errors, setErrors] = useState<FieldErrors>({})

  const list = useQuery({
    queryKey: ['users', filters.params],
    queryFn: async () => (await api.get<Paginated<CustomerDto>>('/users', { params: filters.params })).data,
  })

  const save = useMutation({
    mutationFn: (payload: ReturnType<typeof toCustomerPayload> & { id?: string }) =>
      payload.id ? api.patch(`/users/${payload.id}`, payload) : api.post('/users', payload),
    onSuccess: (_, payload) => {
      qc.invalidateQueries({ queryKey: ['users'] })
      toastSuccess(payload.id ? 'Customer updated' : 'Customer added')
      closeModal()
    },
    onError: (err) => toastError(err, 'Could not save customer'),
  })

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/users/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] })
      toastSuccess('Customer deleted')
      closeModal()
    },
    onError: (err) => toastError(err, 'Could not delete customer'),
  })

  function closeModal() {
    setModal(null)
    setErrors({})
  }

  function openAdd() {
    setForm(emptyCustomerForm())
    setErrors({})
    setModal({ type: 'add' })
  }

  function openEdit(row: CustomerDto) {
    setForm(toCustomerForm(row))
    setErrors({})
    setModal({ type: 'edit', row })
  }

  function submit() {
    const next = validateCustomerForm(form)
    setErrors(next)
    if (Object.keys(next).length) return
    save.mutate({ ...toCustomerPayload(form), id: modal?.type === 'edit' ? modal.row.id : undefined })
  }

  function confirmDelete() {
    if (modal?.type === 'delete') remove.mutate(modal.row.id)
  }

  return {
    ...filters,
    rows: list.data?.data ?? [],
    meta: list.data?.meta,
    isLoading: list.isLoading,
    modal,
    form,
    errors,
    setForm,
    openAdd,
    openEdit,
    openView: (row: CustomerDto) => setModal({ type: 'view', row }),
    openDelete: (row: CustomerDto) => setModal({ type: 'delete', row }),
    closeModal,
    submit,
    confirmDelete,
    saving: save.isPending,
    deleting: remove.isPending,
  }
}
