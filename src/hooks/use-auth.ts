'use client'

import { useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth.store'
import apiClient from '@/lib/api-client'

interface LoginCredentials {
  email: string
  password: string
}

interface RegisterData {
  name: string
  email: string
  password: string
}

export function useAuth() {
  const router = useRouter()
  const { user, accessToken, isAuthenticated, isLoading, setAuth, setLoading, logout: storeLogout } = useAuthStore()

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      setLoading(true)
      try {
        const response = await apiClient.post('/auth/login', credentials)
        const { user, accessToken, refreshToken } = response.data.data
        setAuth(user, accessToken, refreshToken)
        toast.success('Welcome back!')
        router.push('/dashboard')
        return { success: true }
      } catch (error: unknown) {
        const axiosError = error as { response?: { data?: { message?: string } } }
        const message = axiosError?.response?.data?.message || 'Login failed'
        toast.error(message)
        return { success: false, error: message }
      } finally {
        setLoading(false)
      }
    },
    [router, setAuth, setLoading]
  )

  const register = useCallback(
    async (data: RegisterData) => {
      setLoading(true)
      try {
        const response = await apiClient.post('/auth/register', data)
        const { user, accessToken, refreshToken } = response.data.data
        setAuth(user, accessToken, refreshToken)
        toast.success('Account created successfully!')
        router.push('/dashboard')
        return { success: true }
      } catch (error: unknown) {
        const axiosError = error as { response?: { data?: { message?: string } } }
        const message = axiosError?.response?.data?.message || 'Registration failed'
        toast.error(message)
        return { success: false, error: message }
      } finally {
        setLoading(false)
      }
    },
    [router, setAuth, setLoading]
  )

  const logout = useCallback(async () => {
    try {
      await apiClient.post('/auth/logout')
    } catch {
      // ignore error
    } finally {
      storeLogout()
      router.push('/login')
      toast.success('Logged out successfully')
    }
  }, [router, storeLogout])

  const forgotPassword = useCallback(async (email: string) => {
    try {
      await apiClient.post('/auth/forgot-password', { email })
      return { success: true }
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } }
      const message = axiosError?.response?.data?.message || 'Failed to send reset email'
      return { success: false, error: message }
    }
  }, [])

  const resetPassword = useCallback(async (token: string, password: string) => {
    try {
      await apiClient.post('/auth/reset-password', { token, password })
      return { success: true }
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } }
      const message = axiosError?.response?.data?.message || 'Failed to reset password'
      return { success: false, error: message }
    }
  }, [])

  return {
    user,
    accessToken,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
  }
}
