import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CheckCircle2, ClipboardList, Clock, Wallet, XCircle } from 'lucide-react'
import { api, type Kpi, type Paginated } from '../lib/api'
import { formatMoney } from '../lib/cn'
import { DataTable } from '../components/ui/DataTable'
import { Pagination } from '../components/ui/Pagination'
import { StatusBadge } from '../components/ui/StatusBadge'
import { TableToolbar } from '../components/ui/TableToolbar'
import { ActionButtons } from '../components/ui/Actions'
import { StatCard } from '../components/ui/StatCard'

type Order = {
  sn: number
  id: string
  publicId: string
  customer: string
  restaurant: string
  itemCount: number
  totalCents: number
  paymentMethod: string
  status: string
}

export function FoodOrdersPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const params = useMemo(() => ({ page, limit: 10, search, status }), [page, search, status])
  const stats = useQuery({ queryKey: ['food-stats'], queryFn: async () => (await api.get('/food/stats')).data })
  const { data } = useQuery({
    queryKey: ['food', params],
    queryFn: async () => (await api.get<Paginated<Order>>('/food/orders', { params })).data,
  })
  const s = stats.data as {
    totalOrdersToday: Kpi
    inProgress: Kpi
    delivered: Kpi
    cancelled: Kpi
    revenue: Kpi
  } | undefined

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-400">Food Orders</p>
      {s && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          <StatCard title="Total Orders Today" value={s.totalOrdersToday.value} changePct={s.totalOrdersToday.changePct} icon={<ClipboardList className="size-5" />} />
          <StatCard title="Orders InProgress" value={s.inProgress.value} changePct={s.inProgress.changePct} icon={<Clock className="size-5" />} />
          <StatCard title="Delivered Orders" value={s.delivered.value} changePct={s.delivered.changePct} icon={<CheckCircle2 className="size-5" />} />
          <StatCard title="Cancelled Orders" value={s.cancelled.value} changePct={s.cancelled.changePct} icon={<XCircle className="size-5" />} />
          <StatCard title="Revenue" value={s.revenue.value} changePct={s.revenue.changePct} money icon={<Wallet className="size-5" />} />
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
          { value: 'IN_PROGRESS', label: 'In Progress' },
          { value: 'DELIVERED', label: 'Delivered' },
          { value: 'CANCELLED', label: 'Cancelled' },
        ]}
      />
      <DataTable columns={['S.N', 'Order-ID', 'Customer', 'Restaurant', 'Items', 'Total (NPR)', 'Payment', 'Status', 'Action']}>
        {data?.data.map((row) => (
          <tr key={row.id}>
            <td className="px-3 py-2">{row.sn}</td>
            <td className="px-3 py-2">{row.publicId}</td>
            <td className="px-3 py-2">{row.customer}</td>
            <td className="px-3 py-2">{row.restaurant}</td>
            <td className="px-3 py-2">{row.itemCount}</td>
            <td className="px-3 py-2">{formatMoney(row.totalCents)}</td>
            <td className="px-3 py-2">{row.paymentMethod}</td>
            <td className="px-3 py-2">
              <StatusBadge status={row.status} />
            </td>
            <td className="px-3 py-2">
              <ActionButtons onView={() => alert(row.publicId)} />
            </td>
          </tr>
        ))}
      </DataTable>
      {data && <Pagination page={data.meta.page} pageCount={data.meta.pageCount} total={data.meta.total} limit={data.meta.limit} onPage={setPage} />}
    </div>
  )
}
