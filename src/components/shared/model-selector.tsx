'use client'

import { motion } from 'framer-motion'
import { CheckCircle2, Zap, Star, Crown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AIModel {
  id: string
  name: string
  displayName: string
  description: string
  creditCost: number
  badge?: 'Fast' | 'Quality' | 'New' | 'Popular' | 'HD'
  provider?: string
}

interface ModelSelectorProps {
  models: AIModel[]
  selectedModel: string
  onSelect: (modelId: string) => void
  className?: string
}

const badgeConfig = {
  Fast: { color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20', icon: Zap },
  Quality: { color: 'text-blue-400 bg-blue-400/10 border-blue-400/20', icon: Star },
  New: { color: 'text-amber-400 bg-amber-400/10 border-amber-400/20', icon: Star },
  Popular: { color: 'text-purple-400 bg-purple-400/10 border-purple-400/20', icon: Crown },
  HD: { color: 'text-pink-400 bg-pink-400/10 border-pink-400/20', icon: Star },
}

export function ModelSelector({ models, selectedModel, onSelect, className }: ModelSelectorProps) {
  return (
    <div className={cn('grid grid-cols-1 sm:grid-cols-2 gap-3', className)}>
      {models.map((model) => {
        const isSelected = selectedModel === model.id
        const badge = model.badge ? badgeConfig[model.badge] : null
        const BadgeIcon = badge?.icon

        return (
          <motion.button
            key={model.id}
            onClick={() => onSelect(model.id)}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className={cn(
              'relative text-left p-4 rounded-xl border transition-all duration-200 group',
              isSelected
                ? 'bg-violet-600/15 border-violet-500/40 shadow-lg shadow-purple-500/10'
                : 'bg-white/[0.03] border-white/[0.08] hover:bg-white/[0.06] hover:border-white/[0.14]'
            )}
          >
            {isSelected && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-3 right-3"
              >
                <CheckCircle2 className="w-4 h-4 text-violet-400" />
              </motion.div>
            )}

            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <p className={cn('font-semibold text-sm', isSelected ? 'text-white' : 'text-gray-200')}>
                  {model.displayName}
                </p>
                {model.provider && (
                  <p className="text-xs text-gray-600 mt-0.5">{model.provider}</p>
                )}
              </div>
              {badge && BadgeIcon && (
                <span className={cn('flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded border flex-shrink-0', badge.color)}>
                  <BadgeIcon className="w-2.5 h-2.5" />
                  {model.badge}
                </span>
              )}
            </div>

            <p className="text-xs text-gray-500 leading-relaxed mb-3">{model.description}</p>

            <div className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" />
              <span className="text-xs font-medium text-amber-400">{model.creditCost} credits</span>
            </div>

            {isSelected && (
              <motion.div
                layoutId="model-selected-border"
                className="absolute inset-0 rounded-xl border-2 border-violet-500/50 pointer-events-none"
              />
            )}
          </motion.button>
        )
      })}
    </div>
  )
}
