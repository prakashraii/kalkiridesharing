import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Calendar, Car, CheckCircle2, Clock, XCircle, MapPin } from 'lucide-react'
import { api, type Kpi, type Paginated } from '../lib/api'
import { formatMoney } from '../lib/cn'
import { DataTable } from '../components/ui/DataTable'
import { Pagination } from '../components/ui/Pagination'
import { StatusBadge } from '../components/ui/StatusBadge'
import { TableToolbar } from '../components/ui/TableToolbar'
import { ActionButtons } from '../components/ui/Actions'
import { StatCard } from '../components/ui/StatCard'

type Ride = {
  sn: number
  id: string
  publicId: string
  driverId?: string
  driver?: string
  rider: string
  route: string
  fareCents: number
  status: string
  time: string
}

export function RidesPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const params = useMemo(() => ({ page, limit: 10, search, status }), [page, search, status])
  const stats = useQuery({ queryKey: ['rides-stats'], queryFn: async () => (await api.get('/rides/stats')).data })
  const { data } = useQuery({
    queryKey: ['rides', params],
    queryFn: async () => (await api.get<Paginated<Ride>>('/rides', { params })).data,
  })
  const s = stats.data as {
    totalRidesToday: Kpi
    completed: Kpi
    ongoing: Kpi
    scheduled: Kpi
    cancelled: Kpi
  } | undefined

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-400">Ride Management</p>
      {s && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          <StatCard title="Total Rides Today" value={s.totalRidesToday.value} changePct={s.totalRidesToday.changePct} icon={<Car className="size-5" />} />
          <StatCard title="Completed Rides" value={s.completed.value} changePct={s.completed.changePct} icon={<CheckCircle2 className="size-5" />} />
          <StatCard title="Ongoing Rides" value={s.ongoing.value} changePct={s.ongoing.changePct} icon={<Clock className="size-5" />} />
          <StatCard title="Scheduled Rides" value={s.scheduled.value} changePct={s.scheduled.changePct} icon={<Calendar className="size-5" />} />
          <StatCard title="Cancelled Rides" value={s.cancelled.value} changePct={s.cancelled.changePct} icon={<XCircle className="size-5" />} />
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
          { value: 'COMPLETED', label: 'Completed' },
          { value: 'IN_PROGRESS', label: 'In Progress' },
          { value: 'SCHEDULED', label: 'Scheduled' },
          { value: 'CANCELLED', label: 'Cancelled' },
        ]}
      />
      <DataTable columns={['S.N', 'Driver ID', 'Driver', 'Rider', 'Route', 'Fare', 'Status', 'Time', 'Action']}>
        {data?.data.map((row) => (
          <tr key={row.id}>
            <td className="px-3 py-2">{row.sn}</td>
            <td className="px-3 py-2">{row.driverId}</td>
            <td className="px-3 py-2">{row.driver}</td>
            <td className="px-3 py-2">{row.rider}</td>
            <td className="px-3 py-2">{row.route}</td>
            <td className="px-3 py-2">{formatMoney(row.fareCents)}</td>
            <td className="px-3 py-2">
              <StatusBadge status={row.status} />
            </td>
            <td className="px-3 py-2 text-xs">{new Date(row.time).toLocaleString()}</td>
            <td className="px-3 py-2">
              <ActionButtons onView={() => alert(row.route)} extra={<MapPin className="size-4 text-slate-400" />} />
            </td>
          </tr>
        ))}
      </DataTable>
      {data && <Pagination page={data.meta.page} pageCount={data.meta.pageCount} total={data.meta.total} limit={data.meta.limit} onPage={setPage} />}
    </div>
  )
}
