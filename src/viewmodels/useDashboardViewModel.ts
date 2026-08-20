import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { getRealtimeSocket } from '../lib/socket'
import type { DashboardSummary } from '../models/dashboard'

export function useDashboardViewModel() {
  const qc = useQueryClient()
  const query = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => (await api.get<DashboardSummary>('/dashboard/summary?period=today')).data,
  })

  useEffect(() => {
    const socket = getRealtimeSocket()
    const refresh = () => qc.invalidateQueries({ queryKey: ['dashboard'] })
    socket.on('map.updated', refresh)
    socket.on('alert.created', refresh)
    return () => {
      socket.off('map.updated', refresh)
      socket.off('alert.created', refresh)
    }
  }, [qc])

  const data = query.data
  const activityTotal = data
    ? data.rideActivity.cancelled + data.rideActivity.scheduled + data.rideActivity.inProgress + data.rideActivity.completed
    : 0

  return {
    data,
    activityTotal,
    isLoading: query.isLoading,
    isError: query.isError,
  }
}
