'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X, Clock, CheckCircle2, XCircle, Loader2, Download, Eye, RotateCcw } from 'lucide-react'
import { useGenerationStore } from '@/stores/generation.store'
import { useActiveJobPolling } from '@/hooks/use-generations'
import { formatRelativeDate, getJobStatusColor, getMediaUrl } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface GenerationQueueProps {
  className?: string
  maxItems?: number
}

export function GenerationQueue({ className, maxItems = 10 }: GenerationQueueProps) {
  const { activeJobs, removeJob, clearCompleted } = useGenerationStore()

  const pendingJobIds = activeJobs
    .filter((j) => j.status === 'pending' || j.status === 'processing')
    .map((j) => j.id)

  useActiveJobPolling(pendingJobIds)

  const displayedJobs = activeJobs.slice(0, maxItems)
  const hasCompleted = activeJobs.some((j) => j.status === 'completed' || j.status === 'failed')

  if (displayedJobs.length === 0) {
    return (
      <div className={cn('text-center py-8', className)}>
        <div className="w-12 h-12 rounded-xl bg-white/[0.04] flex items-center justify-center mx-auto mb-3">
          <Clock className="w-6 h-6 text-gray-600" />
        </div>
        <p className="text-sm text-gray-500">No active generations</p>
      </div>
    )
  }

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-300">Generation Queue</h3>
        {hasCompleted && (
          <button
            onClick={clearCompleted}
            className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
          >
            Clear completed
          </button>
        )}
      </div>

      <div className="space-y-2">
        <AnimatePresence>
          {displayedJobs.map((job) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20, height: 0 }}
              className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-3 group"
            >
              <div className="flex items-start gap-3">
                {/* Status icon */}
                <div className="flex-shrink-0 mt-0.5">
                  {job.status === 'processing' && (
                    <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
                  )}
                  {job.status === 'pending' && (
                    <Clock className="w-4 h-4 text-amber-400" />
                  )}
                  {job.status === 'completed' && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  )}
                  {job.status === 'failed' && (
                    <XCircle className="w-4 h-4 text-red-400" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn(
                      'text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded',
                      getJobStatusColor(job.status)
                    )}>
                      {job.status}
                    </span>
                    <span className="text-xs text-gray-600 capitalize">{job.type?.replace(/_/g, ' ')}</span>
                  </div>

                  {job.prompt && (
                    <p className="text-xs text-gray-400 truncate mb-1.5">{job.prompt}</p>
                  )}

                  {/* Progress bar */}
                  {(job.status === 'processing' || job.status === 'pending') && (
                    <div className="h-1 bg-white/[0.06] rounded-full overflow-hidden mb-1.5">
                      <motion.div
                        className="h-full bg-gradient-to-r from-violet-600 to-purple-500 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: job.status === 'processing' ? `${job.progress || 0}%` : '5%' }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                      />
                    </div>
                  )}

                  {/* Output thumbnail for completed */}
                  {job.status === 'completed' && job.outputUrls && job.outputUrls.length > 0 && (
                    <div className="flex gap-2 mt-2">
                      {job.outputUrls.slice(0, 3).map((url, i) => (
                        <div key={i} className="w-12 h-12 rounded-lg overflow-hidden bg-white/[0.05]">
                          <img src={getMediaUrl(url)} alt="" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}

                  {job.error && (
                    <p className="text-xs text-red-400 mt-1">{job.error}</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex-shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {job.status === 'completed' && job.outputUrls?.[0] && (
                    <a
                      href={getMediaUrl(job.outputUrls[0])}
                      download
                      className="p-1 text-gray-400 hover:text-white hover:bg-white/[0.08] rounded-lg transition-all"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    onClick={() => removeJob(job.id)}
                    className="p-1 text-gray-500 hover:text-red-400 hover:bg-red-400/[0.08] rounded-lg transition-all"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}
