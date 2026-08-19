import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Car, CheckCircle2, Clock, Wrench, CircleDollarSign } from 'lucide-react'
import { api, type Kpi, type Paginated } from '../lib/api'
import { formatMoney } from '../lib/cn'
import { DataTable } from '../components/ui/DataTable'
import { Pagination } from '../components/ui/Pagination'
import { StatusBadge } from '../components/ui/StatusBadge'
import { TableToolbar } from '../components/ui/TableToolbar'
import { ActionButtons, Modal } from '../components/ui/Actions'
import { StatCard } from '../components/ui/StatCard'

type Vehicle = {
  sn: number
  id: string
  publicId: string
  name: string
  type: string
  ownerName: string
  regNumber: string
  rateCents: number
  status: string
}

export function RentalsPage() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [editing, setEditing] = useState<Vehicle | null>(null)
  const [form, setForm] = useState({ name: '', type: 'Car', ownerName: '', regNumber: '', rateCents: 0, status: 'AVAILABLE' })
  const params = useMemo(() => ({ page, limit: 10, search, status }), [page, search, status])
  const stats = useQuery({ queryKey: ['rental-stats'], queryFn: async () => (await api.get('/rentals/stats')).data })
  const { data } = useQuery({
    queryKey: ['rentals', params],
    queryFn: async () => (await api.get<Paginated<Vehicle>>('/rentals/vehicles', { params })).data,
  })
  const save = useMutation({
    mutationFn: (payload: typeof form & { id?: string }) =>
      payload.id ? api.patch(`/rentals/vehicles/${payload.id}`, payload) : api.post('/rentals/vehicles', payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['rentals'] })
      setEditing(null)
    },
  })
  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/rentals/vehicles/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rentals'] }),
  })
  const s = stats.data as {
    totalVehicles: Kpi
    availableNow: Kpi
    activeRentals: Kpi
    underMaintenance: Kpi
    monthlyRevenue: Kpi
  } | undefined

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-400">Rental Management</p>
      {s && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          <StatCard title="Total Rental Vehicles" value={s.totalVehicles.value} changePct={s.totalVehicles.changePct} icon={<Car className="size-5" />} />
          <StatCard title="Available Now" value={s.availableNow.value} changePct={s.availableNow.changePct} icon={<CheckCircle2 className="size-5" />} />
          <StatCard title="Active Rentals" value={s.activeRentals.value} changePct={s.activeRentals.changePct} icon={<Clock className="size-5" />} />
          <StatCard title="Under Maintenance" value={s.underMaintenance.value} changePct={s.underMaintenance.changePct} icon={<Wrench className="size-5" />} />
          <StatCard title="Monthly Revenue" value={s.monthlyRevenue.value} changePct={s.monthlyRevenue.changePct} money icon={<CircleDollarSign className="size-5" />} />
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
          { value: 'AVAILABLE', label: 'Available' },
          { value: 'RENTED', label: 'Rented' },
          { value: 'MAINTENANCE', label: 'Maintenance' },
          { value: 'UNAVAILABLE', label: 'Unavailable' },
        ]}
        extra={
          <button
            className="h-9 rounded-lg bg-sidebar px-3 text-sm text-white"
            onClick={() => {
              setForm({ name: '', type: 'Car', ownerName: '', regNumber: '', rateCents: 0, status: 'AVAILABLE' })
              setEditing({} as Vehicle)
            }}
          >
            Add vehicle
          </button>
        }
      />
      <DataTable columns={['S.N', 'Vehicle ID', 'Vehicle', 'Type', 'Owner', 'Reg. Number', 'Rate', 'Status', 'Action']}>
        {data?.data.map((row) => (
          <tr key={row.id}>
            <td className="px-3 py-2">{row.sn}</td>
            <td className="px-3 py-2">{row.publicId}</td>
            <td className="px-3 py-2">{row.name}</td>
            <td className="px-3 py-2">{row.type}</td>
            <td className="px-3 py-2">{row.ownerName}</td>
            <td className="px-3 py-2">{row.regNumber}</td>
            <td className="px-3 py-2">{formatMoney(row.rateCents)}</td>
            <td className="px-3 py-2">
              <StatusBadge status={row.status} />
            </td>
            <td className="px-3 py-2">
              <ActionButtons
                onView={() => alert(row.name)}
                onEdit={() => {
                  setForm({
                    name: row.name,
                    type: row.type,
                    ownerName: row.ownerName,
                    regNumber: row.regNumber,
                    rateCents: row.rateCents,
                    status: row.status,
                  })
                  setEditing(row)
                }}
                onDelete={() => confirm('Delete vehicle?') && remove.mutate(row.id)}
              />
            </td>
          </tr>
        ))}
      </DataTable>
      {data && <Pagination page={data.meta.page} pageCount={data.meta.pageCount} total={data.meta.total} limit={data.meta.limit} onPage={setPage} />}
      <Modal open={!!editing} title={editing?.id ? 'Edit vehicle' : 'Add vehicle'} onClose={() => setEditing(null)}>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            save.mutate({ ...form, rateCents: Number(form.rateCents), id: editing?.id })
          }}
        >
          <input className="h-10 w-full rounded border px-3" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="h-10 w-full rounded border px-3" placeholder="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} />
          <input className="h-10 w-full rounded border px-3" placeholder="Owner" value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} />
          <input className="h-10 w-full rounded border px-3" placeholder="Reg number" value={form.regNumber} onChange={(e) => setForm({ ...form, regNumber: e.target.value })} />
          <input className="h-10 w-full rounded border px-3" type="number" placeholder="Rate (cents)" value={form.rateCents} onChange={(e) => setForm({ ...form, rateCents: Number(e.target.value) })} />
          <select className="h-10 w-full rounded border px-3" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option>AVAILABLE</option>
            <option>RENTED</option>
            <option>MAINTENANCE</option>
            <option>UNAVAILABLE</option>
          </select>
          <button className="h-10 w-full rounded bg-sidebar text-white">Save</button>
        </form>
      </Modal>
    </div>
  )
}
