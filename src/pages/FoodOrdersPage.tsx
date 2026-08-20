import { type FormEvent } from 'react'
import { CheckCircle2, ClipboardList, Clock, Wallet, XCircle } from 'lucide-react'
import { DataTable } from '../components/ui/DataTable'
import { Pagination } from '../components/ui/Pagination'
import { StatusBadge } from '../components/ui/StatusBadge'
import { TableToolbar } from '../components/ui/TableToolbar'
import { ActionButtons, Modal } from '../components/ui/Actions'
import { DetailList } from '../components/ui/DetailList'
import { FormActions, SelectField } from '../components/ui/FormField'
import { StatCard } from '../components/ui/StatCard'
import { foodOrderStatusOptions } from '../models/options'
import { useFoodOrdersViewModel } from '../viewmodels/useFoodOrdersViewModel'

export function FoodOrdersPage() {
  const vm = useFoodOrdersViewModel()
  const s = vm.stats

  function onStatusSubmit(e: FormEvent) {
    e.preventDefault()
    vm.saveStatus()
  }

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
      <TableToolbar search={vm.search} onSearch={vm.setSearch} status={vm.status} onStatus={vm.setStatus} statuses={foodOrderStatusOptions} />
      <DataTable columns={['S.N', 'Order-ID', 'Customer', 'Restaurant', 'Items', 'Total (NPR)', 'Payment', 'Status', 'Action']}>
        {vm.rows.map((row) => (
          <tr key={row.id}>
            <td className="px-3 py-2">{row.sn}</td>
            <td className="px-3 py-2">{row.publicId}</td>
            <td className="px-3 py-2">{row.customer}</td>
            <td className="px-3 py-2">{row.restaurant}</td>
            <td className="px-3 py-2">{row.itemCount}</td>
            <td className="px-3 py-2">{row.totalLabel}</td>
            <td className="px-3 py-2">{row.paymentMethod}</td>
            <td className="px-3 py-2">
              <StatusBadge status={row.status} />
            </td>
            <td className="px-3 py-2">
              <ActionButtons onView={() => vm.openView(row)} />
            </td>
          </tr>
        ))}
        {vm.rows.length === 0 && (
          <tr>
            <td colSpan={9} className="px-3 py-8 text-center text-slate-500">
              {vm.isLoading ? 'Loading orders…' : 'No orders found'}
            </td>
          </tr>
        )}
      </DataTable>
      {vm.meta && <Pagination page={vm.meta.page} pageCount={vm.meta.pageCount} total={vm.meta.total} limit={vm.meta.limit} onPage={vm.setPage} />}

      <Modal open={vm.modal?.type === 'view'} title="Order details" onClose={vm.closeModal}>
        {vm.modal?.type === 'view' && (
          <div className="space-y-4">
            <DetailList
              items={[
                { label: 'Order ID', value: vm.modal.row.publicId },
                { label: 'Customer', value: vm.modal.row.customer },
                { label: 'Restaurant', value: vm.modal.row.restaurant },
                { label: 'Items', value: vm.modal.row.itemCount },
                { label: 'Total', value: vm.modal.row.totalLabel },
                { label: 'Payment', value: vm.modal.row.paymentMethod },
                { label: 'Created', value: vm.modal.row.createdLabel },
                { label: 'Status', value: <StatusBadge status={vm.modal.row.status} /> },
              ]}
            />
            <form className="space-y-3" onSubmit={onStatusSubmit}>
              <SelectField label="Update status" value={vm.statusDraft} onChange={(e) => vm.setStatusDraft(e.target.value)}>
                {foodOrderStatusOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </SelectField>
              <FormActions onCancel={vm.closeModal} submitLabel="Update status" pending={vm.saving} />
            </form>
          </div>
        )}
      </Modal>
    </div>
  )
}
