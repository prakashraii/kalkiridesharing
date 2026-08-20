import { type FormEvent } from 'react'
import { Calendar, Car, CheckCircle2, Clock, XCircle } from 'lucide-react'
import { DataTable } from '../components/ui/DataTable'
import { Pagination } from '../components/ui/Pagination'
import { StatusBadge } from '../components/ui/StatusBadge'
import { TableToolbar } from '../components/ui/TableToolbar'
import { ActionButtons, Modal } from '../components/ui/Actions'
import { DetailList } from '../components/ui/DetailList'
import { FormActions, SelectField } from '../components/ui/FormField'
import { StatCard } from '../components/ui/StatCard'
import { RideRouteMap } from '../components/maps/RideRouteMap'
import { rideStatusOptions } from '../models/options'
import { useRidesViewModel } from '../viewmodels/useRidesViewModel'

export function RidesPage() {
  const vm = useRidesViewModel()
  const s = vm.stats

  function onStatusSubmit(e: FormEvent) {
    e.preventDefault()
    vm.saveStatus()
  }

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
      <TableToolbar search={vm.search} onSearch={vm.setSearch} status={vm.status} onStatus={vm.setStatus} statuses={rideStatusOptions} />
      <DataTable columns={['S.N', 'Driver ID', 'Driver', 'Rider', 'Route', 'Fare', 'Status', 'Time', 'Action']}>
        {vm.rows.map((row) => (
          <tr key={row.id}>
            <td className="px-3 py-2">{row.sn}</td>
            <td className="px-3 py-2">{row.driverId}</td>
            <td className="px-3 py-2">{row.driver}</td>
            <td className="px-3 py-2">{row.rider}</td>
            <td className="px-3 py-2">{row.route}</td>
            <td className="px-3 py-2">{row.fareLabel}</td>
            <td className="px-3 py-2">
              <StatusBadge status={row.status} />
            </td>
            <td className="px-3 py-2 text-xs">{row.timeLabel}</td>
            <td className="px-3 py-2">
              <ActionButtons onView={() => vm.openView(row)} onMap={() => vm.openMap(row)} />
            </td>
          </tr>
        ))}
        {vm.rows.length === 0 && (
          <tr>
            <td colSpan={9} className="px-3 py-8 text-center text-slate-500">
              {vm.isLoading ? 'Loading rides…' : 'No rides found'}
            </td>
          </tr>
        )}
      </DataTable>
      {vm.meta && <Pagination page={vm.meta.page} pageCount={vm.meta.pageCount} total={vm.meta.total} limit={vm.meta.limit} onPage={vm.setPage} />}

      <Modal open={vm.modal?.type === 'view'} title="Ride details" onClose={vm.closeModal} size="lg">
        {vm.modal?.type === 'view' && (
          <div className="space-y-4">
            <DetailList
              items={[
                { label: 'Ride ID', value: vm.modal.row.publicId },
                { label: 'Driver', value: vm.modal.row.driver ?? 'Unassigned' },
                { label: 'Driver ID', value: vm.modal.row.driverId },
                { label: 'Rider', value: vm.modal.row.rider },
                { label: 'Pickup', value: vm.modal.row.pickup },
                { label: 'Dropoff', value: vm.modal.row.dropoff },
                { label: 'Fare', value: vm.modal.row.fareLabel },
                { label: 'Time', value: vm.modal.row.timeLabel },
                { label: 'Status', value: <StatusBadge status={vm.modal.row.status} /> },
              ]}
            />
            <form className="space-y-3" onSubmit={onStatusSubmit}>
              <SelectField label="Update status" value={vm.statusDraft} onChange={(e) => vm.setStatusDraft(e.target.value)}>
                {rideStatusOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </SelectField>
              <div className="flex justify-between">
                <button
                  type="button"
                  className="h-10 rounded-lg border border-slate-200 px-4 text-sm"
                  onClick={() => {
                    if (vm.modal?.type === 'view') vm.openMap(vm.modal.row)
                  }}
                >
                  Open map
                </button>
                <FormActions onCancel={vm.closeModal} submitLabel="Update status" pending={vm.saving} />
              </div>
            </form>
          </div>
        )}
      </Modal>

      <RideRouteMap
        open={vm.modal?.type === 'map'}
        pickup={vm.modal?.type === 'map' ? vm.modal.row.pickup : ''}
        dropoff={vm.modal?.type === 'map' ? vm.modal.row.dropoff : ''}
        rider={vm.modal?.type === 'map' ? vm.modal.row.rider : undefined}
        driver={vm.modal?.type === 'map' ? vm.modal.row.driver : undefined}
        onClose={vm.closeModal}
      />
    </div>
  )
}
