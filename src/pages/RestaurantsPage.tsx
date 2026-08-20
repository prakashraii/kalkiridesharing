import { type FormEvent } from 'react'
import { CheckCircle2, Store, XCircle, Ban, Wallet } from 'lucide-react'
import { DataTable } from '../components/ui/DataTable'
import { Pagination } from '../components/ui/Pagination'
import { StatusBadge } from '../components/ui/StatusBadge'
import { TableToolbar } from '../components/ui/TableToolbar'
import { ActionButtons, Modal } from '../components/ui/Actions'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { DetailList } from '../components/ui/DetailList'
import { FormActions, FormField, SelectField, TextInput } from '../components/ui/FormField'
import { StatCard } from '../components/ui/StatCard'
import { LocationMap, LocationPicker } from '../components/maps/LocationMap'
import { formatDate, moneyLabel } from '../models/common'
import { accountStatusOptions } from '../models/options'
import { useRestaurantsViewModel } from '../viewmodels/useRestaurantsViewModel'

export function RestaurantsPage() {
  const vm = useRestaurantsViewModel()
  const s = vm.stats
  const formOpen = vm.modal?.type === 'add' || vm.modal?.type === 'edit'

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    vm.submit()
  }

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
        search={vm.search}
        onSearch={vm.setSearch}
        status={vm.status}
        onStatus={vm.setStatus}
        statuses={accountStatusOptions}
        extra={
          <button className="h-9 rounded-lg bg-sidebar px-3 text-sm text-white" onClick={vm.openAdd}>
            Add restaurant
          </button>
        }
      />
      <DataTable columns={['S.N', 'Restaurant', 'Location', 'Menu Items', 'Orders', 'Earning (NPR)', 'Join Date', 'Status', 'Action']}>
        {vm.rows.map((row) => (
          <tr key={row.id}>
            <td className="px-3 py-2">{row.sn}</td>
            <td className="px-3 py-2">{row.name}</td>
            <td className="px-3 py-2">{row.location}</td>
            <td className="px-3 py-2">{row.menuItemCount}</td>
            <td className="px-3 py-2">{row.orderCount}</td>
            <td className="px-3 py-2">{row.earningLabel}</td>
            <td className="px-3 py-2 text-xs">{row.joinedLabel}</td>
            <td className="px-3 py-2">
              <StatusBadge status={row.status} />
            </td>
            <td className="px-3 py-2">
              <ActionButtons
                onView={() => vm.openView(row)}
                onMap={() => vm.openMap(row)}
                onEdit={() => vm.openEdit(row)}
                onDelete={() => vm.openDelete(row)}
              />
            </td>
          </tr>
        ))}
        {vm.rows.length === 0 && (
          <tr>
            <td colSpan={9} className="px-3 py-8 text-center text-slate-500">
              {vm.isLoading ? 'Loading restaurants…' : 'No restaurants found'}
            </td>
          </tr>
        )}
      </DataTable>
      {vm.meta && <Pagination page={vm.meta.page} pageCount={vm.meta.pageCount} total={vm.meta.total} limit={vm.meta.limit} onPage={vm.setPage} />}

      <Modal open={formOpen} title={vm.modal?.type === 'edit' ? 'Edit restaurant' : 'Add restaurant'} onClose={vm.closeModal} size="lg">
        <form className="space-y-3" onSubmit={onSubmit}>
          <FormField label="Restaurant name" required error={vm.errors.name}>
            <TextInput error={vm.errors.name} value={vm.form.name} onChange={(e) => vm.setForm({ ...vm.form, name: e.target.value })} />
          </FormField>
          <FormField label="Location" required error={vm.errors.location}>
            <TextInput error={vm.errors.location} value={vm.form.location} onChange={(e) => vm.setForm({ ...vm.form, location: e.target.value })} />
          </FormField>
          <LocationPicker location={vm.form.location} onChange={(location) => vm.setForm({ ...vm.form, location })} />
          <FormField label="Menu items" error={vm.errors.menuItemCount}>
            <TextInput type="number" min={0} error={vm.errors.menuItemCount} value={vm.form.menuItemCount} onChange={(e) => vm.setForm({ ...vm.form, menuItemCount: e.target.value })} />
          </FormField>
          <SelectField label="Status" value={vm.form.status} onChange={(e) => vm.setForm({ ...vm.form, status: e.target.value })}>
            {accountStatusOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </SelectField>
          <FormActions onCancel={vm.closeModal} pending={vm.saving} />
        </form>
      </Modal>

      <Modal open={vm.modal?.type === 'view'} title="Restaurant details" onClose={vm.closeModal} size="lg">
        {vm.modal?.type === 'view' && (
          <div className="space-y-4">
            <DetailList
              items={[
                { label: 'Name', value: vm.modal.row.name },
                { label: 'Location', value: vm.modal.row.location },
                { label: 'Menu items', value: vm.modal.row.menuItemCount },
                { label: 'Orders', value: vm.modal.row.orderCount },
                { label: 'Earnings', value: moneyLabel(vm.modal.row.earningCents) },
                { label: 'Joined', value: formatDate(vm.modal.row.joinedAt) },
                { label: 'Status', value: <StatusBadge status={vm.modal.row.status} /> },
              ]}
            />
            <LocationMap location={vm.modal.row.location} />
          </div>
        )}
      </Modal>

      <Modal open={vm.modal?.type === 'map'} title={vm.modal?.type === 'map' ? vm.modal.row.name : 'Location'} onClose={vm.closeModal} size="lg">
        {vm.modal?.type === 'map' && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">{vm.modal.row.location}</p>
            <LocationMap location={vm.modal.row.location} height={360} />
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={vm.modal?.type === 'delete'}
        title="Delete restaurant"
        message={`Delete ${vm.modal?.type === 'delete' ? vm.modal.row.name : 'this restaurant'}? This cannot be undone.`}
        pending={vm.deleting}
        onClose={vm.closeModal}
        onConfirm={vm.confirmDelete}
      />
    </div>
  )
}
