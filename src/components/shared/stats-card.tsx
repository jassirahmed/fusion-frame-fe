'use client'

import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatsCardProps {
  icon: LucideIcon
  label: string
  value: number | string
  change?: number
  prefix?: string
  suffix?: string
  gradient?: string
  className?: string
  delay?: number
}

function useCountUp(target: number, duration = 1500, delay = 0) {
  const [count, setCount] = useState(0)
  const rafRef = useRef<number>()

  useEffect(() => {
    const timer = setTimeout(() => {
      const startTime = performance.now()
      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime
        const progress = Math.min(elapsed / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 3)
        setCount(Math.floor(eased * target))
        if (progress < 1) {
          rafRef.current = requestAnimationFrame(animate)
        } else {
          setCount(target)
        }
      }
      rafRef.current = requestAnimationFrame(animate)
    }, delay)

    return () => {
      clearTimeout(timer)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [target, duration, delay])

  return count
}

export function StatsCard({
  icon: Icon,
  label,
  value,
  change,
  prefix = '',
  suffix = '',
  gradient = 'from-violet-600 to-purple-600',
  className,
  delay = 0,
}: StatsCardProps) {
  const numericValue = typeof value === 'number' ? value : 0
  const animatedValue = useCountUp(numericValue, 1200, delay)
  const displayValue = typeof value === 'string' ? value : animatedValue

  const isPositive = (change ?? 0) >= 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: delay / 1000 }}
      className={cn(
        'bg-white/[0.04] backdrop-blur-xl border border-white/[0.08] rounded-xl p-5',
        'hover:bg-white/[0.06] hover:border-white/[0.12] transition-all duration-200 group',
        className
      )}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={cn(
          'w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br shadow-lg',
          gradient,
          'shadow-purple-500/20'
        )}>
          <Icon className="w-5 h-5 text-white" />
        </div>

        {change !== undefined && (
          <div className={cn(
            'flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full',
            isPositive
              ? 'text-emerald-400 bg-emerald-400/10'
              : 'text-red-400 bg-red-400/10'
          )}>
            {isPositive ? '↑' : '↓'} {Math.abs(change)}%
          </div>
        )}
      </div>

      <div>
        <p className="text-2xl font-bold text-white mb-1">
          {prefix}
          {typeof value === 'number' ? displayValue.toLocaleString() : displayValue}
          {suffix}
        </p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </motion.div>
  )
}
