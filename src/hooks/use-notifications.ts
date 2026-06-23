'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuthStore } from '@/stores/auth.store'
import { Notification } from '@/types'

export function useNotifications() {
  const { isAuthenticated, accessToken } = useAuthStore()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isConnected, setIsConnected] = useState(false)
  const eventSourceRef = useRef<EventSource | null>(null)

  useEffect(() => {
    if (!isAuthenticated || !accessToken) return

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1'
    const url = `${apiUrl}/notifications/stream?token=${accessToken}`

    try {
      const eventSource = new EventSource(url)
      eventSourceRef.current = eventSource

      eventSource.onopen = () => setIsConnected(true)

      eventSource.addEventListener('notification', (e) => {
        const notification = JSON.parse(e.data) as Notification
        setNotifications((prev) => [notification, ...prev.slice(0, 49)])
        setUnreadCount((prev) => prev + 1)
      })

      eventSource.addEventListener('notifications', (e) => {
        const data = JSON.parse(e.data) as Notification[]
        setNotifications(data)
        setUnreadCount(data.filter((n) => !n.read).length)
      })

      eventSource.onerror = () => {
        setIsConnected(false)
        eventSource.close()
        // Reconnect after 5s
        setTimeout(() => {
          eventSourceRef.current = null
        }, 5000)
      }
    } catch {
      setIsConnected(false)
    }

    return () => {
      eventSourceRef.current?.close()
      eventSourceRef.current = null
      setIsConnected(false)
    }
  }, [isAuthenticated, accessToken])

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
    setUnreadCount((prev) => Math.max(0, prev - 1))
  }

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    setUnreadCount(0)
  }

  const clearAll = () => {
    setNotifications([])
    setUnreadCount(0)
  }

  return { notifications, unreadCount, isConnected, markAsRead, markAllAsRead, clearAll }
}
