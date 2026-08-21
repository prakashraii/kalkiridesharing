import { cn } from '../../lib/cn'

const styles: Record<string, string> = {
  ACTIVE: 'bg-emerald-100 text-emerald-700',
  INACTIVE: 'bg-slate-200 text-slate-600',
  SUSPENDED: 'bg-rose-100 text-rose-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
  IN_PROGRESS: 'bg-amber-100 text-amber-700',
  SCHEDULED: 'bg-sky-100 text-sky-700',
  CANCELLED: 'bg-rose-100 text-rose-700',
  AVAILABLE: 'bg-emerald-100 text-emerald-700',
  RENTED: 'bg-sky-100 text-sky-700',
  MAINTENANCE: 'bg-amber-100 text-amber-700',
  UNAVAILABLE: 'bg-slate-200 text-slate-600',
  OUT_OF_STOCK: 'bg-rose-100 text-rose-700',
  DELIVERED: 'bg-emerald-100 text-emerald-700',
  CREDIT: 'bg-emerald-100 text-emerald-700',
  DEBIT: 'bg-rose-100 text-rose-700',
  PENDING: 'bg-amber-100 text-amber-700',
  FAILED: 'bg-rose-100 text-rose-700',
}

const labels: Record<string, string> = {
  IN_PROGRESS: 'In Progress',
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  SUSPENDED: 'Suspended',
  OUT_OF_STOCK: 'Out of Stock',
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex min-w-[72px] items-center justify-center rounded-md px-2.5 py-1 text-xs font-medium',
        styles[status] ?? 'bg-slate-100 text-slate-600',
      )}
    >
      {labels[status] ?? status.replaceAll('_', ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase())}
    </span>
  )
}
