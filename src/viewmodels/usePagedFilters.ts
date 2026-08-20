import { useMemo, useState } from 'react'

export function usePagedFilters() {
  const [page, setPage] = useState(1)
  const [search, setSearchState] = useState('')
  const [status, setStatusState] = useState('')

  const params = useMemo(() => ({ page, limit: 10, search, status }), [page, search, status])

  return {
    page,
    setPage,
    search,
    status,
    params,
    setSearch: (value: string) => {
      setSearchState(value)
      setPage(1)
    },
    setStatus: (value: string) => {
      setStatusState(value)
      setPage(1)
    },
  }
}
