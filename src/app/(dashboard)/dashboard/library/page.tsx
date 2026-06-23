'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Image, Video, Star, Trash2, Search, Filter, Loader2, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import apiClient from '@/lib/api-client'
import { Asset } from '@/types'
import { EmptyState } from '@/components/shared/empty-state'
import { formatDate, getMediaUrl } from '@/lib/utils'

export default function LibraryPage() {
  const queryClient = useQueryClient()
  const [selectedType, setSelectedType] = useState<'ALL' | 'IMAGE' | 'VIDEO' | 'FAVORITES'>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['library', selectedType, searchQuery, page],
    queryFn: async () => {
      const isFavorite = selectedType === 'FAVORITES' ? true : undefined
      const type = (selectedType === 'IMAGE' || selectedType === 'VIDEO') ? selectedType : undefined
      const response = await apiClient.get('/assets', {
        params: {
          page,
          limit: 24,
          type,
          isFavorite,
          search: searchQuery || undefined,
        },
      })
      return response.data.data as { data: Asset[]; meta: { total: number; totalPages: number } }
    },
    staleTime: 10000,
  })

  const toggleFavoriteMutation = useMutation({
    mutationFn: async ({ id, isFavorite }: { id: string; isFavorite: boolean }) => {
      await apiClient.patch(`/assets/${id}`, { isFavorite: !isFavorite })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] })
    },
    onError: () => toast.error('Failed to update favorite status'),
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/assets/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] })
      toast.success('Asset deleted')
    },
    onError: () => toast.error('Failed to delete asset'),
  })

  const assets = data?.data ?? []
  const meta = data?.meta

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Media Library</h2>
          <p className="text-gray-400 text-sm mt-1">Manage and access all your creations and uploads</p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white/[0.02] border border-white/[0.06] p-4 rounded-xl">
        <div className="flex flex-wrap gap-2">
          {(['ALL', 'IMAGE', 'VIDEO', 'FAVORITES'] as const).map((type) => (
            <button
              key={type}
              onClick={() => { setSelectedType(type); setPage(1) }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedType === type
                  ? 'bg-violet-600/25 border border-violet-500/50 text-white'
                  : 'bg-white/[0.04] border border-white/[0.08] text-gray-400 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              {type === 'ALL' && 'All Media'}
              {type === 'IMAGE' && 'Images'}
              {type === 'VIDEO' && 'Videos'}
              {type === 'FAVORITES' && 'Favorites'}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setPage(1) }}
            placeholder="Search assets..."
            className="w-full bg-white/[0.04] border border-white/[0.1] rounded-xl pl-10 pr-4 py-2 text-white placeholder:text-gray-600 text-sm focus:outline-none focus:border-purple-500/50 transition-all"
          />
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-purple-500 animate-spin mb-3" />
          <p className="text-gray-400 text-sm">Loading media library...</p>
        </div>
      ) : assets.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title={searchQuery ? 'No matches found' : 'Library is empty'}
          description={searchQuery ? 'Try a different search query' : 'Your generated images and videos will appear here'}
        />
      ) : (
        <div className="space-y-6">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.05 } }, hidden: {} }}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
          >
            {assets.map((asset) => (
              <motion.div
                key={asset.id}
                variants={{ hidden: { opacity: 0, scale: 0.95 }, visible: { opacity: 1, scale: 1 } }}
                className="group relative aspect-square bg-white/[0.04] border border-white/[0.08] rounded-xl overflow-hidden hover:border-white/[0.14] transition-all"
              >
                {asset.type === 'VIDEO' ? (
                  <video
                    src={getMediaUrl(asset.url)}
                    className="w-full h-full object-cover"
                    muted
                    loop
                    onMouseEnter={(e) => e.currentTarget.play()}
                    onMouseLeave={(e) => e.currentTarget.pause()}
                  />
                ) : (
                  <img
                    src={getMediaUrl(asset.url)}
                    alt={asset.name || asset.filename}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}

                {/* Overlay on Hover */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => toggleFavoriteMutation.mutate({ id: asset.id, isFavorite: asset.isFavorite })}
                      className="p-1.5 bg-black/40 hover:bg-black/60 rounded-lg text-white transition-all"
                    >
                      <Star className={`w-3.5 h-3.5 ${asset.isFavorite ? 'fill-yellow-400 text-yellow-400' : 'text-white'}`} />
                    </button>
                    <button
                      onClick={() => deleteMutation.mutate(asset.id)}
                      className="p-1.5 bg-red-950/40 hover:bg-red-950/80 rounded-lg text-red-400 hover:text-red-300 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400">{formatDate(asset.createdAt)}</p>
                    <p className="text-xs text-white font-medium truncate mt-0.5">{asset.name || asset.filename}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="px-4 py-2 bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] disabled:opacity-40 disabled:cursor-not-allowed text-sm text-gray-300 rounded-lg"
              >
                Previous
              </button>
              <span className="text-sm text-gray-400">
                Page {page} of {meta.totalPages}
              </span>
              <button
                disabled={page === meta.totalPages}
                onClick={() => setPage(p => p + 1)}
                className="px-4 py-2 bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] disabled:opacity-40 disabled:cursor-not-allowed text-sm text-gray-300 rounded-lg"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
