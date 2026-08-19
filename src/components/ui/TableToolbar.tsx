import { Filter, Search } from 'lucide-react'
import type { ReactNode } from 'react'

export function TableToolbar({
  search,
  onSearch,
  status,
  onStatus,
  statuses,
  extra,
}: {
  search: string
  onSearch: (v: string) => void
  status: string
  onStatus: (v: string) => void
  statuses: { value: string; label: string }[]
  extra?: ReactNode
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <label className="flex h-9 w-[250px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm">
        <Search className="size-4 text-slate-400" />
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search"
          className="w-full bg-transparent outline-none"
        />
      </label>
      <div className="flex items-center gap-2">
        {extra}
        <span className="text-sm text-slate-500">Sort By:</span>
        <select
          value={status}
          onChange={(e) => onStatus(e.target.value)}
          className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm"
        >
          <option value="">Status</option>
          {statuses.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <button className="flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-sm">
          <Filter className="size-4" /> Filter
        </button>
      </div>
    </div>
  )
}
