import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type Paginated } from '../lib/api'
import { formatMoney } from '../lib/cn'
import { DataTable } from '../components/ui/DataTable'
import { Pagination } from '../components/ui/Pagination'
import { StatusBadge } from '../components/ui/StatusBadge'
import { TableToolbar } from '../components/ui/TableToolbar'
import { ActionButtons, Modal } from '../components/ui/Actions'

type Driver = {
  sn: number
  id: string
  name: string
  publicId: string
  phone: string
  vehicleType: string
  totalRides: number
  totalDeliveries: number
  earningsCents: number
  status: string
}

export function DriversPage() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [editing, setEditing] = useState<Driver | null>(null)
  const [form, setForm] = useState({ name: '', phone: '', vehicleType: 'Car', status: 'ACTIVE' })
  const params = useMemo(() => ({ page, limit: 10, search, status }), [page, search, status])
  const { data } = useQuery({
    queryKey: ['drivers', params],
    queryFn: async () => (await api.get<Paginated<Driver>>('/drivers', { params })).data,
  })
  const save = useMutation({
    mutationFn: (payload: typeof form & { id?: string }) =>
      payload.id ? api.patch(`/drivers/${payload.id}`, payload) : api.post('/drivers', payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['drivers'] })
      setEditing(null)
    },
  })
  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/drivers/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['drivers'] }),
  })

  return (
    <div>
      <p className="mb-3 text-xs text-slate-400">User Management &gt; Drivers</p>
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
              setForm({ name: '', phone: '', vehicleType: 'Car', status: 'ACTIVE' })
              setEditing({} as Driver)
            }}
          >
            Add driver
          </button>
        }
      />
      <DataTable columns={['S.N', 'Driver Name', 'Driver ID', 'Phone Number', 'Vehicle Type', 'Total Rides', 'Total Delivery', 'Earnings', 'Status', 'Action']}>
        {data?.data.map((row) => (
          <tr key={row.id}>
            <td className="px-3 py-2">{row.sn}</td>
            <td className="px-3 py-2">{row.name}</td>
            <td className="px-3 py-2">{row.publicId}</td>
            <td className="px-3 py-2">{row.phone}</td>
            <td className="px-3 py-2">{row.vehicleType}</td>
            <td className="px-3 py-2">{row.totalRides}</td>
            <td className="px-3 py-2">{row.totalDeliveries}</td>
            <td className="px-3 py-2">{formatMoney(row.earningsCents)}</td>
            <td className="px-3 py-2">
              <StatusBadge status={row.status} />
            </td>
            <td className="px-3 py-2">
              <ActionButtons
                onView={() => alert(row.name)}
                onEdit={() => {
                  setForm({ name: row.name, phone: row.phone, vehicleType: row.vehicleType, status: row.status })
                  setEditing(row)
                }}
                onDelete={() => confirm('Delete driver?') && remove.mutate(row.id)}
              />
            </td>
          </tr>
        ))}
      </DataTable>
      {data && <Pagination page={data.meta.page} pageCount={data.meta.pageCount} total={data.meta.total} limit={data.meta.limit} onPage={setPage} />}
      <Modal open={!!editing} title={editing?.id ? 'Edit driver' : 'Add driver'} onClose={() => setEditing(null)}>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            save.mutate({ ...form, id: editing?.id })
          }}
        >
          <input className="h-10 w-full rounded border px-3" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="h-10 w-full rounded border px-3" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input className="h-10 w-full rounded border px-3" placeholder="Vehicle type" value={form.vehicleType} onChange={(e) => setForm({ ...form, vehicleType: e.target.value })} />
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
