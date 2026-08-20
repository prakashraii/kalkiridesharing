import { type FormEvent } from 'react'
import { DataTable } from '../components/ui/DataTable'
import { Pagination } from '../components/ui/Pagination'
import { StatusBadge } from '../components/ui/StatusBadge'
import { TableToolbar } from '../components/ui/TableToolbar'
import { ActionButtons, Modal } from '../components/ui/Actions'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { DetailList } from '../components/ui/DetailList'
import { FormActions, FormField, SelectField, TextInput } from '../components/ui/FormField'
import { accountStatusOptions } from '../models/options'
import { useCustomersViewModel } from '../viewmodels/useCustomersViewModel'

export function CustomersPage() {
  const vm = useCustomersViewModel()
  const formOpen = vm.modal?.type === 'add' || vm.modal?.type === 'edit'

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    vm.submit()
  }

  return (
    <div>
      <p className="mb-3 text-xs text-slate-400">User Management &gt; Customers</p>
      <TableToolbar
        search={vm.search}
        onSearch={vm.setSearch}
        status={vm.status}
        onStatus={vm.setStatus}
        statuses={accountStatusOptions}
        extra={
          <button className="h-9 rounded-lg bg-sidebar px-3 text-sm text-white" onClick={vm.openAdd}>
            Add customer
          </button>
        }
      />
      <DataTable columns={['S.N', 'Name', 'Customer ID', 'Phone Number', 'Total Rides', 'Total order', 'Status', 'Action']}>
        {vm.rows.map((row) => (
          <tr key={row.id} className="text-slate-700">
            <td className="px-3 py-2">{row.sn}</td>
            <td className="px-3 py-2">{row.name}</td>
            <td className="px-3 py-2">{row.publicId}</td>
            <td className="px-3 py-2">{row.phone}</td>
            <td className="px-3 py-2">{row.totalRides}</td>
            <td className="px-3 py-2">{row.totalOrders}</td>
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
            <td colSpan={8} className="px-3 py-8 text-center text-slate-500">
              {vm.isLoading ? 'Loading customers…' : 'No customers found'}
            </td>
          </tr>
        )}
      </DataTable>
      {vm.meta && (
        <Pagination page={vm.meta.page} pageCount={vm.meta.pageCount} total={vm.meta.total} limit={vm.meta.limit} onPage={vm.setPage} />
      )}

      <Modal open={formOpen} title={vm.modal?.type === 'edit' ? 'Edit customer' : 'Add customer'} onClose={vm.closeModal}>
        <form className="space-y-3" onSubmit={onSubmit}>
          <FormField label="Full name" required error={vm.errors.name}>
            <TextInput error={vm.errors.name} value={vm.form.name} onChange={(e) => vm.setForm({ ...vm.form, name: e.target.value })} />
          </FormField>
          <FormField label="Phone number" required error={vm.errors.phone}>
            <TextInput error={vm.errors.phone} value={vm.form.phone} onChange={(e) => vm.setForm({ ...vm.form, phone: e.target.value })} />
          </FormField>
          <FormField label="Email" error={vm.errors.email} hint="Optional">
            <TextInput type="email" error={vm.errors.email} value={vm.form.email} onChange={(e) => vm.setForm({ ...vm.form, email: e.target.value })} />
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

      <Modal open={vm.modal?.type === 'view'} title="Customer details" onClose={vm.closeModal}>
        {vm.modal?.type === 'view' && (
          <DetailList
            items={[
              { label: 'Name', value: vm.modal.row.name },
              { label: 'Customer ID', value: vm.modal.row.publicId },
              { label: 'Phone', value: vm.modal.row.phone },
              { label: 'Email', value: vm.modal.row.email },
              { label: 'Total rides', value: vm.modal.row.totalRides },
              { label: 'Total orders', value: vm.modal.row.totalOrders },
              { label: 'Status', value: <StatusBadge status={vm.modal.row.status} /> },
            ]}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={vm.modal?.type === 'delete'}
        title="Delete customer"
        message={`Delete ${vm.modal?.type === 'delete' ? vm.modal.row.name : 'this customer'}? This cannot be undone.`}
        pending={vm.deleting}
        onClose={vm.closeModal}
        onConfirm={vm.confirmDelete}
      />
    </div>
  )
}
