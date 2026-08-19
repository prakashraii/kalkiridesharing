import { Eye, Pencil, Trash2, X } from 'lucide-react'
import type { ReactNode } from 'react'

export function ActionButtons({
  onView,
  onEdit,
  onDelete,
  extra,
}: {
  onView?: () => void
  onEdit?: () => void
  onDelete?: () => void
  extra?: ReactNode
}) {
  return (
    <div className="flex items-center justify-center gap-2 text-slate-500">
      {onView && (
        <button onClick={onView} className="rounded p-1 hover:bg-slate-100" title="View">
          <Eye className="size-4" />
        </button>
      )}
      {onEdit && (
        <button onClick={onEdit} className="rounded p-1 hover:bg-slate-100" title="Edit">
          <Pencil className="size-4" />
        </button>
      )}
      {onDelete && (
        <button onClick={onDelete} className="rounded p-1 hover:bg-rose-50 hover:text-rose-600" title="Delete">
          <Trash2 className="size-4" />
        </button>
      )}
      {extra}
    </div>
  )
}

export function Modal({
  title,
  open,
  onClose,
  children,
}: {
  title: string
  open: boolean
  onClose: () => void
  children: ReactNode
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose}>
            <X className="size-5 text-slate-400" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
