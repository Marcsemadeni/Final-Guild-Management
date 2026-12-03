import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import { dashboardKeys } from '../lib/queryKeys'
import type { DashboardResponse } from '../types'

export function useDashboard() {
  return useQuery({
    queryKey: dashboardKeys.all,
    queryFn: () => api.get<DashboardResponse>('/dashboard'),
  })
}
