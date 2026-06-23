'use client'

import { useState, useCallback } from 'react'
import apiClient from '@/lib/api-client'

interface UploadOptions {
  onProgress?: (progress: number) => void
  endpoint?: string
}

interface UploadResult {
  url: string
  filename: string
  fileSize: number
  mimeType: string
  id: string
}

export function useUpload(options: UploadOptions = {}) {
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const upload = useCallback(
    async (file: File): Promise<UploadResult | null> => {
      setIsUploading(true)
      setProgress(0)
      setError(null)

      const formData = new FormData()
      formData.append('file', file)

      try {
        const response = await apiClient.post(options.endpoint || '/assets/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
              setProgress(percent)
              options.onProgress?.(percent)
            }
          },
        })
        return response.data.data as UploadResult
      } catch (err: unknown) {
        const axiosError = err as { response?: { data?: { message?: string } } }
        const message = axiosError?.response?.data?.message || 'Upload failed'
        setError(message)
        return null
      } finally {
        setIsUploading(false)
      }
    },
    [options]
  )

  const uploadMultiple = useCallback(
    async (files: File[]): Promise<UploadResult[]> => {
      const results: UploadResult[] = []
      for (const file of files) {
        const result = await upload(file)
        if (result) results.push(result)
      }
      return results
    },
    [upload]
  )

  const reset = useCallback(() => {
    setProgress(0)
    setError(null)
    setIsUploading(false)
  }, [])

  return { upload, uploadMultiple, isUploading, progress, error, reset }
}
