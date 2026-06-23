'use client'

import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Clock, ChevronDown, Plus, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PromptEditorProps {
  prompt: string
  onPromptChange: (value: string) => void
  negativePrompt?: string
  onNegativePromptChange?: (value: string) => void
  onEnhance?: () => Promise<void>
  isEnhancing?: boolean
  promptHistory?: string[]
  maxLength?: number
  placeholder?: string
  className?: string
}

export function PromptEditor({
  prompt,
  onPromptChange,
  negativePrompt = '',
  onNegativePromptChange,
  onEnhance,
  isEnhancing = false,
  promptHistory = [],
  maxLength = 1000,
  placeholder = 'Describe what you want to create...',
  className,
}: PromptEditorProps) {
  const [showNegative, setShowNegative] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const charPercent = (prompt.length / maxLength) * 100
  const isNearLimit = charPercent > 80

  return (
    <div className={cn('space-y-3', className)}>
      {/* Main prompt */}
      <div className="relative">
        <label className="block text-sm font-medium text-gray-300 mb-2">Prompt</label>
        <div className={cn(
          'relative rounded-xl border transition-all duration-200',
          'focus-within:border-purple-500/50 focus-within:bg-white/[0.06]',
          'bg-white/[0.04] border-white/[0.1]'
        )}>
          <textarea
            ref={textareaRef}
            value={prompt}
            onChange={(e) => onPromptChange(e.target.value.slice(0, maxLength))}
            placeholder={placeholder}
            rows={4}
            className="w-full bg-transparent rounded-xl px-4 pt-3 pb-10 text-white placeholder:text-gray-600 text-sm focus:outline-none resize-none leading-relaxed"
          />
          <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {/* History */}
              {promptHistory.length > 0 && (
                <div className="relative">
                  <button
                    onClick={() => setShowHistory(!showHistory)}
                    className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-300 transition-colors px-2 py-1 rounded-lg hover:bg-white/[0.06]"
                  >
                    <Clock className="w-3 h-3" />
                    History
                    <ChevronDown className={cn('w-3 h-3 transition-transform', showHistory && 'rotate-180')} />
                  </button>
                  <AnimatePresence>
                    {showHistory && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        className="absolute bottom-full mb-2 left-0 w-72 bg-[#141420] border border-white/[0.1] rounded-xl shadow-2xl overflow-hidden z-50"
                      >
                        <div className="p-2 border-b border-white/[0.08]">
                          <p className="text-xs font-semibold text-gray-400 px-2">Recent prompts</p>
                        </div>
                        <div className="max-h-48 overflow-y-auto">
                          {promptHistory.map((hist, i) => (
                            <button
                              key={i}
                              onClick={() => { onPromptChange(hist); setShowHistory(false) }}
                              className="w-full text-left px-3 py-2 text-xs text-gray-300 hover:text-white hover:bg-white/[0.06] transition-colors leading-relaxed"
                            >
                              {hist.slice(0, 100)}{hist.length > 100 ? '...' : ''}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className={cn('text-xs', isNearLimit ? 'text-amber-400' : 'text-gray-600')}>
                {prompt.length}/{maxLength}
              </span>
              {onEnhance && (
                <button
                  onClick={onEnhance}
                  disabled={isEnhancing || !prompt.trim()}
                  className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg bg-violet-600/20 hover:bg-violet-600/30 text-violet-400 hover:text-violet-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-violet-500/20"
                >
                  <Sparkles className={cn('w-3 h-3', isEnhancing && 'animate-spin')} />
                  {isEnhancing ? 'Enhancing...' : 'Enhance'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Char limit bar */}
        {isNearLimit && (
          <div className="mt-1 h-0.5 bg-white/[0.05] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-amber-500 rounded-full"
              style={{ width: `${charPercent}%` }}
            />
          </div>
        )}
      </div>

      {/* Negative prompt toggle */}
      {onNegativePromptChange && (
        <div>
          <button
            onClick={() => setShowNegative(!showNegative)}
            className="flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-gray-300 transition-colors"
          >
            {showNegative ? <Minus className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
            Negative prompt
          </button>

          <AnimatePresence>
            {showNegative && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-2">
                  <textarea
                    value={negativePrompt}
                    onChange={(e) => onNegativePromptChange(e.target.value)}
                    placeholder="Things to avoid in the generation (e.g., blurry, low quality, watermark)..."
                    rows={2}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-white placeholder:text-gray-600 text-sm focus:outline-none focus:border-red-500/30 focus:bg-white/[0.05] transition-all resize-none"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
