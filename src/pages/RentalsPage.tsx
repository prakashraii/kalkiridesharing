import { type FormEvent } from 'react'
import { Car, CheckCircle2, Clock, Wrench, CircleDollarSign } from 'lucide-react'
import { DataTable } from '../components/ui/DataTable'
import { Pagination } from '../components/ui/Pagination'
import { StatusBadge } from '../components/ui/StatusBadge'
import { TableToolbar } from '../components/ui/TableToolbar'
import { ActionButtons, Modal } from '../components/ui/Actions'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { DetailList } from '../components/ui/DetailList'
import { FormActions, FormField, SelectField, TextInput } from '../components/ui/FormField'
import { StatCard } from '../components/ui/StatCard'
import { moneyLabel } from '../models/common'
import { rentalTypeOptions, vehicleStatusOptions } from '../models/options'
import { useRentalsViewModel } from '../viewmodels/useRentalsViewModel'

export function RentalsPage() {
  const vm = useRentalsViewModel()
  const s = vm.stats
  const formOpen = vm.modal?.type === 'add' || vm.modal?.type === 'edit'
  const typeOptions =
    vm.form.type && !rentalTypeOptions.some((o) => o.value === vm.form.type)
      ? [{ value: vm.form.type, label: vm.form.type }, ...rentalTypeOptions]
      : rentalTypeOptions

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    vm.submit()
  }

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
        search={vm.search}
        onSearch={vm.setSearch}
        status={vm.status}
        onStatus={vm.setStatus}
        statuses={vehicleStatusOptions}
        extra={
          <button className="h-9 rounded-lg bg-sidebar px-3 text-sm text-white" onClick={vm.openAdd}>
            Add vehicle
          </button>
        }
      />
      <DataTable columns={['S.N', 'Vehicle ID', 'Vehicle', 'Type', 'Owner', 'Reg. Number', 'Rate', 'Status', 'Action']}>
        {vm.rows.map((row) => (
          <tr key={row.id}>
            <td className="px-3 py-2">{row.sn}</td>
            <td className="px-3 py-2">{row.publicId}</td>
            <td className="px-3 py-2">{row.name}</td>
            <td className="px-3 py-2">{row.type}</td>
            <td className="px-3 py-2">{row.ownerName}</td>
            <td className="px-3 py-2">{row.regNumber}</td>
            <td className="px-3 py-2">{row.rateLabel}</td>
            <td className="px-3 py-2">
              <StatusBadge status={row.status} />
            </td>
            <td className="px-3 py-2">
              <ActionButtons onView={() => vm.openView(row)} onEdit={() => vm.openEdit(row)} onDelete={() => vm.openDelete(row)} />
            </td>
          </tr>
        ))}
        {vm.rows.length === 0 && (
          <tr>
            <td colSpan={9} className="px-3 py-8 text-center text-slate-500">
              {vm.isLoading ? 'Loading vehicles…' : 'No vehicles found'}
            </td>
          </tr>
        )}
      </DataTable>
      {vm.meta && <Pagination page={vm.meta.page} pageCount={vm.meta.pageCount} total={vm.meta.total} limit={vm.meta.limit} onPage={vm.setPage} />}

      <Modal open={formOpen} title={vm.modal?.type === 'edit' ? 'Edit vehicle' : 'Add vehicle'} onClose={vm.closeModal}>
        <form className="space-y-3" onSubmit={onSubmit}>
          <FormField label="Vehicle name" required error={vm.errors.name}>
            <TextInput error={vm.errors.name} value={vm.form.name} onChange={(e) => vm.setForm({ ...vm.form, name: e.target.value })} />
          </FormField>
          <SelectField label="Type" required error={vm.errors.type} value={vm.form.type} onChange={(e) => vm.setForm({ ...vm.form, type: e.target.value })}>
            {typeOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </SelectField>
          <FormField label="Owner" required error={vm.errors.ownerName}>
            <TextInput error={vm.errors.ownerName} value={vm.form.ownerName} onChange={(e) => vm.setForm({ ...vm.form, ownerName: e.target.value })} />
          </FormField>
          <FormField label="Registration number" required error={vm.errors.regNumber}>
            <TextInput error={vm.errors.regNumber} value={vm.form.regNumber} onChange={(e) => vm.setForm({ ...vm.form, regNumber: e.target.value })} />
          </FormField>
          <FormField label="Daily rate (NPR)" required error={vm.errors.rateNpr} hint="Stored as cents on the server">
            <TextInput type="number" min={0} error={vm.errors.rateNpr} value={vm.form.rateNpr} onChange={(e) => vm.setForm({ ...vm.form, rateNpr: e.target.value })} />
          </FormField>
          <SelectField label="Status" value={vm.form.status} onChange={(e) => vm.setForm({ ...vm.form, status: e.target.value })}>
            {vehicleStatusOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </SelectField>
          <FormActions onCancel={vm.closeModal} pending={vm.saving} />
        </form>
      </Modal>

      <Modal open={vm.modal?.type === 'view'} title="Vehicle details" onClose={vm.closeModal}>
        {vm.modal?.type === 'view' && (
          <DetailList
            items={[
              { label: 'Vehicle ID', value: vm.modal.row.publicId },
              { label: 'Name', value: vm.modal.row.name },
              { label: 'Type', value: vm.modal.row.type },
              { label: 'Owner', value: vm.modal.row.ownerName },
              { label: 'Reg. number', value: vm.modal.row.regNumber },
              { label: 'Rate', value: moneyLabel(vm.modal.row.rateCents) },
              { label: 'Status', value: <StatusBadge status={vm.modal.row.status} /> },
            ]}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={vm.modal?.type === 'delete'}
        title="Delete vehicle"
        message={`Delete ${vm.modal?.type === 'delete' ? vm.modal.row.name : 'this vehicle'}? This cannot be undone.`}
        pending={vm.deleting}
        onClose={vm.closeModal}
        onConfirm={vm.confirmDelete}
      />
    </div>
  )
}
