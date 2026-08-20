import { ArrowDownLeft, ArrowUpRight, Clock, Users, Wallet } from 'lucide-react'
import { DataTable } from '../components/ui/DataTable'
import { Pagination } from '../components/ui/Pagination'
import { StatusBadge } from '../components/ui/StatusBadge'
import { TableToolbar } from '../components/ui/TableToolbar'
import { ActionButtons, Modal } from '../components/ui/Actions'
import { DetailList } from '../components/ui/DetailList'
import { StatCard } from '../components/ui/StatCard'
import { walletStatusOptions } from '../models/options'
import { useWalletViewModel } from '../viewmodels/useWalletViewModel'

export function WalletPage() {
  const vm = useWalletViewModel()
  const s = vm.stats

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
      <TableToolbar search={vm.search} onSearch={vm.setSearch} status={vm.status} onStatus={vm.setStatus} statuses={walletStatusOptions} />
      <DataTable columns={['S.N', 'Owner', 'Owner Type', 'Type', 'Amount', 'Reference', 'Status', 'Date', 'Action']}>
        {vm.rows.map((row) => (
          <tr key={row.id}>
            <td className="px-3 py-2">{row.sn}</td>
            <td className="px-3 py-2">{row.owner}</td>
            <td className="px-3 py-2">{row.ownerType}</td>
            <td className="px-3 py-2">
              <StatusBadge status={row.type} />
            </td>
            <td className="px-3 py-2">{row.amountLabel}</td>
            <td className="px-3 py-2 text-xs">{row.reference}</td>
            <td className="px-3 py-2">
              <StatusBadge status={row.status} />
            </td>
            <td className="px-3 py-2 text-xs">{row.createdLabel}</td>
            <td className="px-3 py-2">
              <ActionButtons onView={() => vm.openView(row)} />
            </td>
          </tr>
        ))}
        {vm.rows.length === 0 && (
          <tr>
            <td colSpan={9} className="px-3 py-8 text-center text-slate-500">
              {vm.isLoading ? 'Loading transactions…' : 'No transactions found'}
            </td>
          </tr>
        )}
      </DataTable>
      {vm.meta && <Pagination page={vm.meta.page} pageCount={vm.meta.pageCount} total={vm.meta.total} limit={vm.meta.limit} onPage={vm.setPage} />}

      <Modal open={vm.modal?.type === 'view'} title="Transaction details" onClose={vm.closeModal}>
        {vm.modal?.type === 'view' && (
          <DetailList
            items={[
              { label: 'Owner', value: vm.modal.row.owner },
              { label: 'Owner type', value: vm.modal.row.ownerType },
              { label: 'Type', value: <StatusBadge status={vm.modal.row.type} /> },
              { label: 'Amount', value: vm.modal.row.amountLabel },
              { label: 'Reference', value: vm.modal.row.reference },
              { label: 'Status', value: <StatusBadge status={vm.modal.row.status} /> },
              { label: 'Date', value: vm.modal.row.createdLabel },
            ]}
          />
        )}
      </Modal>
    </div>
  )
}
