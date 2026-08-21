import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type Kpi, type Paginated } from '../lib/api'
import { toastError, toastSuccess } from '../lib/toast'
import {
  emptyBookForm,
  toBookForm,
  toBookPayload,
  toBookVM,
  validateBookForm,
  type BookDto,
  type BookForm,
} from '../models/book'
import type { FieldErrors } from '../models/options'
import { usePagedFilters } from './usePagedFilters'
import type { EntityModal } from './types'

export function useBooksViewModel() {
  const qc = useQueryClient()
  const filters = usePagedFilters()
  const [modal, setModal] = useState<EntityModal<BookDto>>(null)
  const [form, setForm] = useState<BookForm>(emptyBookForm())
  const [errors, setErrors] = useState<FieldErrors>({})

  const stats = useQuery({
    queryKey: ['book-stats'],
    queryFn: async () =>
      (
        await api.get<{
          totalBooks: Kpi
          available: Kpi
          outOfStock: Kpi
          inactive: Kpi
          catalogValue: Kpi
        }>('/books/stats')
      ).data,
  })

  const list = useQuery({
    queryKey: ['books', filters.params],
    queryFn: async () => (await api.get<Paginated<BookDto>>('/books', { params: filters.params })).data,
  })

  const save = useMutation({
    mutationFn: (payload: ReturnType<typeof toBookPayload> & { id?: string }) =>
      payload.id ? api.patch(`/books/${payload.id}`, payload) : api.post('/books', payload),
    onSuccess: (_, payload) => {
      qc.invalidateQueries({ queryKey: ['books'] })
      qc.invalidateQueries({ queryKey: ['book-stats'] })
      toastSuccess(payload.id ? 'Book updated' : 'Book added')
      closeModal()
    },
    onError: (err) => toastError(err, 'Could not save book'),
  })

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/books/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['books'] })
      qc.invalidateQueries({ queryKey: ['book-stats'] })
      toastSuccess('Book deleted')
      closeModal()
    },
    onError: (err) => toastError(err, 'Could not delete book'),
  })

  function closeModal() {
    setModal(null)
    setErrors({})
  }

  function openAdd() {
    setForm(emptyBookForm())
    setErrors({})
    setModal({ type: 'add' })
  }

  function openEdit(row: BookDto) {
    setForm(toBookForm(row))
    setErrors({})
    setModal({ type: 'edit', row })
  }

  function submit() {
    const next = validateBookForm(form)
    setErrors(next)
    if (Object.keys(next).length) return
    save.mutate({ ...toBookPayload(form), id: modal?.type === 'edit' ? modal.row.id : undefined })
  }

  function confirmDelete() {
    if (modal?.type === 'delete') remove.mutate(modal.row.id)
  }

  return {
    ...filters,
    stats: stats.data,
    rows: (list.data?.data ?? []).map(toBookVM),
    meta: list.data?.meta,
    isLoading: list.isLoading,
    modal,
    form,
    errors,
    setForm,
    openAdd,
    openEdit,
    openView: (row: BookDto) => setModal({ type: 'view', row }),
    openDelete: (row: BookDto) => setModal({ type: 'delete', row }),
    closeModal,
    submit,
    confirmDelete,
    saving: save.isPending,
    deleting: remove.isPending,
  }
}
