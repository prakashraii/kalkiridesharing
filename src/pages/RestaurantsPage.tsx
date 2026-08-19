import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, Store, XCircle, Ban, Wallet } from 'lucide-react'
import { api, type Kpi, type Paginated } from '../lib/api'
import { formatMoney } from '../lib/cn'
import { DataTable } from '../components/ui/DataTable'
import { Pagination } from '../components/ui/Pagination'
import { StatusBadge } from '../components/ui/StatusBadge'
import { TableToolbar } from '../components/ui/TableToolbar'
import { ActionButtons, Modal } from '../components/ui/Actions'
import { StatCard } from '../components/ui/StatCard'

type Restaurant = {
  sn: number
  id: string
  name: string
  location: string
  menuItemCount: number
  orderCount: number
  earningCents: number
  joinedAt: string
  status: string
}

export function RestaurantsPage() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [editing, setEditing] = useState<Restaurant | null>(null)
  const [form, setForm] = useState({ name: '', location: '', menuItemCount: 0, status: 'ACTIVE' })
  const params = useMemo(() => ({ page, limit: 10, search, status }), [page, search, status])
  const stats = useQuery({ queryKey: ['resto-stats'], queryFn: async () => (await api.get('/restaurants/stats')).data })
  const { data } = useQuery({
    queryKey: ['restaurants', params],
    queryFn: async () => (await api.get<Paginated<Restaurant>>('/restaurants', { params })).data,
  })
  const save = useMutation({
    mutationFn: (payload: typeof form & { id?: string }) =>
      payload.id ? api.patch(`/restaurants/${payload.id}`, payload) : api.post('/restaurants', payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['restaurants'] })
      setEditing(null)
    },
  })
  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/restaurants/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['restaurants'] }),
  })
  const s = stats.data as {
    totalRestaurants: Kpi
    active: Kpi
    inactive: Kpi
    suspended: Kpi
    earnings: Kpi
  } | undefined

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-400">Restaurants</p>
      {s && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          <StatCard title="Total Restaurants" value={s.totalRestaurants.value} changePct={s.totalRestaurants.changePct} icon={<Store className="size-5" />} />
          <StatCard title="Active Restaurants" value={s.active.value} changePct={s.active.changePct} icon={<CheckCircle2 className="size-5" />} />
          <StatCard title="Inactive Restaurants" value={s.inactive.value} changePct={s.inactive.changePct} icon={<Ban className="size-5" />} />
          <StatCard title="Suspended" value={s.suspended.value} changePct={s.suspended.changePct} icon={<XCircle className="size-5" />} />
          <StatCard title="Earnings" value={s.earnings.value} changePct={s.earnings.changePct} money icon={<Wallet className="size-5" />} />
        </div>
      )}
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
              setForm({ name: '', location: '', menuItemCount: 0, status: 'ACTIVE' })
              setEditing({} as Restaurant)
            }}
          >
            Add restaurant
          </button>
        }
      />
      <DataTable columns={['S.N', 'Restaurant', 'Location', 'Menu Items', 'Orders', 'Earning (NPR)', 'Join Date', 'Status', 'Action']}>
        {data?.data.map((row) => (
          <tr key={row.id}>
            <td className="px-3 py-2">{row.sn}</td>
            <td className="px-3 py-2">{row.name}</td>
            <td className="px-3 py-2">{row.location}</td>
            <td className="px-3 py-2">{row.menuItemCount}</td>
            <td className="px-3 py-2">{row.orderCount}</td>
            <td className="px-3 py-2">{formatMoney(row.earningCents)}</td>
            <td className="px-3 py-2 text-xs">{new Date(row.joinedAt).toLocaleDateString()}</td>
            <td className="px-3 py-2">
              <StatusBadge status={row.status} />
            </td>
            <td className="px-3 py-2">
              <ActionButtons
                onView={() => alert(row.name)}
                onEdit={() => {
                  setForm({ name: row.name, location: row.location, menuItemCount: row.menuItemCount, status: row.status })
                  setEditing(row)
                }}
                onDelete={() => confirm('Delete restaurant?') && remove.mutate(row.id)}
              />
            </td>
          </tr>
        ))}
      </DataTable>
      {data && <Pagination page={data.meta.page} pageCount={data.meta.pageCount} total={data.meta.total} limit={data.meta.limit} onPage={setPage} />}
      <Modal open={!!editing} title={editing?.id ? 'Edit restaurant' : 'Add restaurant'} onClose={() => setEditing(null)}>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            save.mutate({ ...form, menuItemCount: Number(form.menuItemCount), id: editing?.id })
          }}
        >
          <input className="h-10 w-full rounded border px-3" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="h-10 w-full rounded border px-3" placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <input className="h-10 w-full rounded border px-3" type="number" placeholder="Menu items" value={form.menuItemCount} onChange={(e) => setForm({ ...form, menuItemCount: Number(e.target.value) })} />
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
