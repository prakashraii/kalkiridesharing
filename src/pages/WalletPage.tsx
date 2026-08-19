import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowDownLeft, ArrowUpRight, Clock, Users, Wallet } from 'lucide-react'
import { api, type Kpi, type Paginated } from '../lib/api'
import { formatMoney } from '../lib/cn'
import { DataTable } from '../components/ui/DataTable'
import { Pagination } from '../components/ui/Pagination'
import { StatusBadge } from '../components/ui/StatusBadge'
import { TableToolbar } from '../components/ui/TableToolbar'
import { ActionButtons } from '../components/ui/Actions'
import { StatCard } from '../components/ui/StatCard'

type Tx = {
  sn: number
  id: string
  owner: string
  ownerType: string
  type: string
  amountCents: number
  reference?: string
  status: string
  createdAt: string
}

export function WalletPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const params = useMemo(() => ({ page, limit: 10, search, status }), [page, search, status])
  const stats = useQuery({ queryKey: ['wallet-stats'], queryFn: async () => (await api.get('/wallet/stats')).data })
  const { data } = useQuery({
    queryKey: ['wallet', params],
    queryFn: async () => (await api.get<Paginated<Tx>>('/wallet/transactions', { params })).data,
  })
  const s = stats.data as {
    totalBalance: Kpi
    credits: Kpi
    debits: Kpi
    wallets: Kpi
    pending: Kpi
  } | undefined

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-400">Finance &gt; Wallet & Transactions</p>
      {s && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          <StatCard title="Total Balance" value={s.totalBalance.value} changePct={s.totalBalance.changePct} money icon={<Wallet className="size-5" />} />
          <StatCard title="Credits" value={s.credits.value} changePct={s.credits.changePct} money icon={<ArrowDownLeft className="size-5" />} />
          <StatCard title="Debits" value={s.debits.value} changePct={s.debits.changePct} money icon={<ArrowUpRight className="size-5" />} />
          <StatCard title="Wallets" value={s.wallets.value} changePct={s.wallets.changePct} icon={<Users className="size-5" />} />
          <StatCard title="Pending" value={s.pending.value} changePct={s.pending.changePct} icon={<Clock className="size-5" />} />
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
          { value: 'PENDING', label: 'Pending' },
          { value: 'FAILED', label: 'Failed' },
        ]}
      />
      <DataTable columns={['S.N', 'Owner', 'Owner Type', 'Type', 'Amount', 'Reference', 'Status', 'Date', 'Action']}>
        {data?.data.map((row) => (
          <tr key={row.id}>
            <td className="px-3 py-2">{row.sn}</td>
            <td className="px-3 py-2">{row.owner}</td>
            <td className="px-3 py-2">{row.ownerType}</td>
            <td className="px-3 py-2">
              <StatusBadge status={row.type} />
            </td>
            <td className="px-3 py-2">{formatMoney(row.amountCents)}</td>
            <td className="px-3 py-2 text-xs">{row.reference}</td>
            <td className="px-3 py-2">
              <StatusBadge status={row.status} />
            </td>
            <td className="px-3 py-2 text-xs">{new Date(row.createdAt).toLocaleString()}</td>
            <td className="px-3 py-2">
              <ActionButtons onView={() => alert(row.reference ?? row.id)} />
            </td>
          </tr>
        ))}
      </DataTable>
      {data && <Pagination page={data.meta.page} pageCount={data.meta.pageCount} total={data.meta.total} limit={data.meta.limit} onPage={setPage} />}
    </div>
  )
}
