import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User } from '@/types'

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
}

interface AuthActions {
  setAuth: (user: User, accessToken: string, refreshToken?: string) => void
  setUser: (user: User) => void
  setLoading: (loading: boolean) => void
  logout: () => void
  refreshAuth: () => Promise<void>
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,

      setAuth: (user, accessToken, refreshToken) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('accessToken', accessToken)
          if (refreshToken) localStorage.setItem('refreshToken', refreshToken)
        }
        set({ user, accessToken, refreshToken: refreshToken || get().refreshToken, isAuthenticated: true })
      },

      setUser: (user) => set({ user }),

      setLoading: (loading) => set({ isLoading: loading }),

      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
        }
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false })
      },

      refreshAuth: async () => {
        const refreshToken = get().refreshToken || (typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null)
        if (!refreshToken) {
          get().logout()
          return
        }

        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
          })

          if (!response.ok) throw new Error('Refresh failed')

          const data = await response.json()
          const { accessToken: newAccessToken, refreshToken: newRefreshToken, user } = data.data

          if (typeof window !== 'undefined') {
            localStorage.setItem('accessToken', newAccessToken)
            if (newRefreshToken) localStorage.setItem('refreshToken', newRefreshToken)
          }

          set({
            accessToken: newAccessToken,
            refreshToken: newRefreshToken || refreshToken,
            user: user || get().user,
            isAuthenticated: true,
          })
        } catch {
          get().logout()
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
