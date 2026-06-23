'use client'

import { motion } from 'framer-motion'
import { Zap, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import Link from 'next/link'

interface CreditMeterProps {
  credits: number
  creditsTotal: number
  className?: string
  compact?: boolean
}

export function CreditMeter({ credits, creditsTotal, className, compact = false }: CreditMeterProps) {
  const percentage = Math.max(0, Math.min(100, (credits / creditsTotal) * 100))
  const isLow = percentage < 20
  const isCritical = percentage < 10

  const gradientColor = isCritical
    ? 'from-red-600 to-red-500'
    : isLow
    ? 'from-amber-600 to-amber-500'
    : 'from-violet-600 to-purple-500'

  const textColor = isCritical ? 'text-red-400' : isLow ? 'text-amber-400' : 'text-gray-400'

  if (compact) {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <Zap className="w-3 h-3 text-amber-400 flex-shrink-0" />
        <div className="flex-1 h-1 bg-white/[0.08] rounded-full overflow-hidden">
          <motion.div
            className={cn('h-full bg-gradient-to-r rounded-full', gradientColor)}
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
          />
        </div>
        <span className={cn('text-xs font-medium flex-shrink-0', textColor)}>
          {credits.toLocaleString()}
        </span>
      </div>
    )
  }

  return (
    <div className={cn('bg-white/[0.04] border border-white/[0.08] rounded-xl p-4', className)}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-semibold text-white">Credits</span>
        </div>
        {isLow && (
          <Link href="/dashboard/billing">
            <span className={cn(
              'text-xs font-medium px-2 py-0.5 rounded-full animate-pulse',
              isCritical
                ? 'text-red-400 bg-red-400/10'
                : 'text-amber-400 bg-amber-400/10'
            )}>
              {isCritical ? 'Critical' : 'Low'}
            </span>
          </Link>
        )}
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden mb-3">
        <motion.div
          className={cn('h-full bg-gradient-to-r rounded-full', gradientColor)}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
        />
      </div>

      <div className="flex items-center justify-between">
        <span className={cn('text-sm font-bold', isCritical ? 'text-red-400' : isLow ? 'text-amber-400' : 'text-white')}>
          {credits.toLocaleString()}
        </span>
        <span className="text-xs text-gray-600">/ {creditsTotal.toLocaleString()}</span>
      </div>

      {isLow && (
        <Link href="/dashboard/billing" className="block mt-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-violet-400 hover:text-violet-300 transition-colors">
            <TrendingUp className="w-3 h-3" />
            Upgrade for more credits
          </div>
        </Link>
      )}
    </div>
  )
}
