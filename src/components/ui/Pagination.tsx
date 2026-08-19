import { ChevronLeft, ChevronRight } from 'lucide-react'

export function Pagination({
  page,
  pageCount,
  total,
  limit,
  onPage,
}: {
  page: number
  pageCount: number
  total: number
  limit: number
  onPage: (page: number) => void
}) {
  const from = total === 0 ? 0 : (page - 1) * limit + 1
  const to = Math.min(page * limit, total)
  const pages = Array.from({ length: Math.min(3, pageCount) }, (_, i) => i + 1)

  return (
    <div className="flex items-center justify-between px-2 py-3 text-sm text-slate-600">
      <p>
        Showing {from} to {to} of {total}
      </p>
      <div className="flex items-center gap-1">
        <button className="rounded p-1 hover:bg-slate-100" onClick={() => onPage(Math.max(1, page - 1))} disabled={page === 1}>
          <ChevronLeft className="size-4" />
        </button>
        {pages.map((p) => (
          <button
            key={p}
            onClick={() => onPage(p)}
            className={`size-8 rounded ${p === page ? 'bg-slate-900 text-white' : 'hover:bg-slate-100'}`}
          >
            {p}
          </button>
        ))}
        <button
          className="rounded p-1 hover:bg-slate-100"
          onClick={() => onPage(Math.min(pageCount, page + 1))}
          disabled={page === pageCount}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  )
}
