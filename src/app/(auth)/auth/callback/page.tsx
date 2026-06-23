'use client'

import { useEffect, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'
import apiClient from '@/lib/api-client'

function AuthCallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const setAuth = useAuthStore((state) => state.setAuth)
  const isProcessing = useRef(false)

  useEffect(() => {
    const handleCallback = async () => {
      if (isProcessing.current) return
      isProcessing.current = true

      const accessToken = searchParams.get('accessToken')
      const refreshToken = searchParams.get('refreshToken')

      if (!accessToken || !refreshToken) {
        router.push('/login?error=auth_failed')
        return
      }

      try {
        // Temporarily set tokens in localStorage so apiClient can use them
        localStorage.setItem('accessToken', accessToken)
        localStorage.setItem('refreshToken', refreshToken)

        // Fetch the user profile
        const response = await apiClient.get('/auth/me')
        const user = response.data

        // Update the Zustand store
        setAuth(user, accessToken, refreshToken)

        // Redirect to dashboard
        router.push('/dashboard')
      } catch (error) {
        console.error('Failed to fetch user profile during auth callback', error)
        // Cleanup if failed
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        router.push('/login?error=auth_failed')
      }
    }

    handleCallback()
  }, [router, searchParams, setAuth])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center py-12 text-center"
    >
      <Loader2 className="w-12 h-12 text-purple-500 animate-spin mb-4" />
      <h2 className="text-xl font-semibold text-white mb-2">Authenticating...</h2>
      <p className="text-gray-400">Please wait while we complete your login.</p>
    </motion.div>
  )
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Loader2 className="w-12 h-12 text-purple-500 animate-spin mb-4" />
        <h2 className="text-xl font-semibold text-white mb-2">Loading...</h2>
      </div>
    }>
      <AuthCallbackContent />
    </Suspense>
  )
}
