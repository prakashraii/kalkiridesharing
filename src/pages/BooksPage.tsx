import { type FormEvent } from 'react'
import { Ban, BookOpen, CheckCircle2, CircleDollarSign, PackageX } from 'lucide-react'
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
import { bookCategoryOptions, bookStatusOptions } from '../models/options'
import { useBooksViewModel } from '../viewmodels/useBooksViewModel'

export function BooksPage() {
  const vm = useBooksViewModel()
  const s = vm.stats
  const formOpen = vm.modal?.type === 'add' || vm.modal?.type === 'edit'
  const categoryOptions =
    vm.form.category && !bookCategoryOptions.some((o) => o.value === vm.form.category)
      ? [{ value: vm.form.category, label: vm.form.category }, ...bookCategoryOptions]
      : bookCategoryOptions

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    vm.submit()
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-400">Book List</p>
      {s && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          <StatCard title="Total Books" value={s.totalBooks.value} changePct={s.totalBooks.changePct} icon={<BookOpen className="size-5" />} />
          <StatCard title="Available" value={s.available.value} changePct={s.available.changePct} icon={<CheckCircle2 className="size-5" />} />
          <StatCard title="Out of Stock" value={s.outOfStock.value} changePct={s.outOfStock.changePct} icon={<PackageX className="size-5" />} />
          <StatCard title="Inactive" value={s.inactive.value} changePct={s.inactive.changePct} icon={<Ban className="size-5" />} />
          <StatCard title="Catalog Value" value={s.catalogValue.value} changePct={s.catalogValue.changePct} money icon={<CircleDollarSign className="size-5" />} />
        </div>
      )}
      <TableToolbar
        search={vm.search}
        onSearch={vm.setSearch}
        status={vm.status}
        onStatus={vm.setStatus}
        statuses={bookStatusOptions}
        extra={
          <button className="h-9 rounded-lg bg-sidebar px-3 text-sm text-white" onClick={vm.openAdd}>
            Add book
          </button>
        }
      />
      <DataTable columns={['S.N', 'Book ID', 'Title', 'Author', 'Category', 'Price (NPR)', 'Stock', 'Status', 'Action']}>
        {vm.rows.map((row) => (
          <tr key={row.id}>
            <td className="px-3 py-2">{row.sn}</td>
            <td className="px-3 py-2">{row.publicId}</td>
            <td className="px-3 py-2">{row.title}</td>
            <td className="px-3 py-2">{row.author}</td>
            <td className="px-3 py-2">{row.category}</td>
            <td className="px-3 py-2">{row.priceLabel}</td>
            <td className="px-3 py-2">{row.stock}</td>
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
              {vm.isLoading ? 'Loading books…' : 'No books found'}
            </td>
          </tr>
        )}
      </DataTable>
      {vm.meta && <Pagination page={vm.meta.page} pageCount={vm.meta.pageCount} total={vm.meta.total} limit={vm.meta.limit} onPage={vm.setPage} />}

      <Modal open={formOpen} title={vm.modal?.type === 'edit' ? 'Edit book' : 'Add book'} onClose={vm.closeModal}>
        <form className="space-y-3" onSubmit={onSubmit}>
          <FormField label="Title" required error={vm.errors.title}>
            <TextInput error={vm.errors.title} value={vm.form.title} onChange={(e) => vm.setForm({ ...vm.form, title: e.target.value })} />
          </FormField>
          <FormField label="Author" required error={vm.errors.author}>
            <TextInput error={vm.errors.author} value={vm.form.author} onChange={(e) => vm.setForm({ ...vm.form, author: e.target.value })} />
          </FormField>
          <SelectField label="Category" required error={vm.errors.category} value={vm.form.category} onChange={(e) => vm.setForm({ ...vm.form, category: e.target.value })}>
            {categoryOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </SelectField>
          <FormField label="Price (NPR)" required error={vm.errors.priceNpr} hint="Stored as cents on the server">
            <TextInput type="number" min={0} error={vm.errors.priceNpr} value={vm.form.priceNpr} onChange={(e) => vm.setForm({ ...vm.form, priceNpr: e.target.value })} />
          </FormField>
          <FormField label="Stock" required error={vm.errors.stock}>
            <TextInput type="number" min={0} error={vm.errors.stock} value={vm.form.stock} onChange={(e) => vm.setForm({ ...vm.form, stock: e.target.value })} />
          </FormField>
          <SelectField label="Status" value={vm.form.status} onChange={(e) => vm.setForm({ ...vm.form, status: e.target.value })}>
            {bookStatusOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </SelectField>
          <FormActions onCancel={vm.closeModal} pending={vm.saving} />
        </form>
      </Modal>

      <Modal open={vm.modal?.type === 'view'} title="Book details" onClose={vm.closeModal}>
        {vm.modal?.type === 'view' && (
          <DetailList
            items={[
              { label: 'Book ID', value: vm.modal.row.publicId },
              { label: 'Title', value: vm.modal.row.title },
              { label: 'Author', value: vm.modal.row.author },
              { label: 'Category', value: vm.modal.row.category },
              { label: 'Price', value: moneyLabel(vm.modal.row.priceCents) },
              { label: 'Stock', value: vm.modal.row.stock },
              { label: 'Status', value: <StatusBadge status={vm.modal.row.status} /> },
            ]}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={vm.modal?.type === 'delete'}
        title="Delete book"
        message={`Delete ${vm.modal?.type === 'delete' ? vm.modal.row.title : 'this book'}? This cannot be undone.`}
        pending={vm.deleting}
        onClose={vm.closeModal}
        onConfirm={vm.confirmDelete}
      />
    </div>
  )
}
