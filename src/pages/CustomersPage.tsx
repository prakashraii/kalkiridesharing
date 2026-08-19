import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type Paginated } from '../lib/api'
import { DataTable } from '../components/ui/DataTable'
import { Pagination } from '../components/ui/Pagination'
import { StatusBadge } from '../components/ui/StatusBadge'
import { TableToolbar } from '../components/ui/TableToolbar'
import { ActionButtons, Modal } from '../components/ui/Actions'

type Customer = {
  sn: number
  id: string
  name: string
  publicId: string
  phone: string
  status: string
  totalRides: number
  totalOrders: number
}

export function CustomersPage() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [editing, setEditing] = useState<Customer | null>(null)
  const [form, setForm] = useState({ name: '', phone: '', status: 'ACTIVE' })

  const params = useMemo(() => ({ page, limit: 10, search, status }), [page, search, status])
  const { data } = useQuery({
    queryKey: ['users', params],
    queryFn: async () => (await api.get<Paginated<Customer>>('/users', { params })).data,
  })

  const save = useMutation({
    mutationFn: (payload: typeof form & { id?: string }) =>
      payload.id
        ? api.patch(`/users/${payload.id}`, payload)
        : api.post('/users', payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] })
      setEditing(null)
    },
  })
  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/users/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  })

  return (
    <div>
      <p className="mb-3 text-xs text-slate-400">User Management &gt; Customers</p>
      <TableToolbar
        search={search}
        onSearch={(v) => {
          setSearch(v)
          setPage(1)
        }}
        status={status}
        onStatus={(v) => {
          setStatus(v)
          setPage(1)
        }}
        statuses={[
          { value: 'ACTIVE', label: 'Active' },
          { value: 'INACTIVE', label: 'Inactive' },
          { value: 'SUSPENDED', label: 'Suspended' },
        ]}
        extra={
          <button
            className="h-9 rounded-lg bg-sidebar px-3 text-sm text-white"
            onClick={() => {
              setForm({ name: '', phone: '', status: 'ACTIVE' })
              setEditing({} as Customer)
            }}
          >
            Add customer
          </button>
        }
      />
      <DataTable columns={['S.N', 'Name', 'Customer ID', 'Phone Number', 'Total Rides', 'Total order', 'Status', 'Action']}>
        {data?.data.map((row) => (
          <tr key={row.id} className="text-slate-700">
            <td className="px-3 py-2">{row.sn}</td>
            <td className="px-3 py-2">{row.name}</td>
            <td className="px-3 py-2">{row.publicId}</td>
            <td className="px-3 py-2">{row.phone}</td>
            <td className="px-3 py-2">{row.totalRides}</td>
            <td className="px-3 py-2">{row.totalOrders}</td>
            <td className="px-3 py-2">
              <StatusBadge status={row.status} />
            </td>
            <td className="px-3 py-2">
              <ActionButtons
                onView={() => alert(`${row.name}\n${row.phone}`)}
                onEdit={() => {
                  setForm({ name: row.name, phone: row.phone, status: row.status })
                  setEditing(row)
                }}
                onDelete={() => {
                  if (confirm('Delete this customer?')) remove.mutate(row.id)
                }}
              />
            </td>
          </tr>
        ))}
      </DataTable>
      {data && (
        <Pagination page={data.meta.page} pageCount={data.meta.pageCount} total={data.meta.total} limit={data.meta.limit} onPage={setPage} />
      )}
      <Modal
        open={!!editing}
        title={editing?.id ? 'Edit customer' : 'Add customer'}
        onClose={() => setEditing(null)}
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            save.mutate({ ...form, id: editing?.id })
          }}
        >
          <input className="h-10 w-full rounded border px-3" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="h-10 w-full rounded border px-3" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <select className="h-10 w-full rounded border px-3" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option>ACTIVE</option>
            <option>INACTIVE</option>
            <option>SUSPENDED</option>
          </select>
          <button className="h-10 w-full rounded bg-sidebar text-white">Save</button>
        </form>
      </Modal>
    </div>
  )
}
