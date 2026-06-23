'use client'

import { useQuery } from '@tanstack/react-query'
import apiClient from '@/lib/api-client'
import { useAuthStore } from '@/stores/auth.store'

interface CreditBalance {
  credits: number
  creditsTotal: number
  plan: string
  creditsUsedToday: number
  creditsUsedThisMonth: number
}

export function useCredits() {
  const { isAuthenticated } = useAuthStore()

  return useQuery({
    queryKey: ['credits'],
    queryFn: async () => {
      const response = await apiClient.get('/credits/balance')
      return response.data.data as CreditBalance
    },
    enabled: isAuthenticated,
    staleTime: 60_000,
    refetchInterval: 120_000,
  })
}

export interface CreditHistoryItem {
  id: string
  type: string
  amount: number
  reason: string
  createdAt: string
}

export interface CreditHistoryResponse {
  data: CreditHistoryItem[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export function useCreditHistory(page = 1) {
  const { isAuthenticated } = useAuthStore()

  return useQuery({
    queryKey: ['credit-history', page],
    queryFn: async () => {
      const response = await apiClient.get('/credits/history', {
        params: { page, limit: 20 },
      })
      return response.data.data as CreditHistoryResponse
    },
    enabled: isAuthenticated,
    staleTime: 30_000,
  })
}
