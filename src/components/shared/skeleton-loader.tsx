import { cn } from '@/lib/utils'

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('bg-white/[0.04] border border-white/[0.06] rounded-xl p-5 space-y-4', className)}>
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-xl bg-white/[0.06] shimmer" />
        <div className="w-16 h-5 rounded-full bg-white/[0.06] shimmer" />
      </div>
      <div>
        <div className="w-20 h-7 rounded-lg bg-white/[0.06] shimmer mb-2" />
        <div className="w-28 h-4 rounded-md bg-white/[0.04] shimmer" />
      </div>
    </div>
  )
}

export function SkeletonImageGrid({ count = 4, className }: { count?: number; className?: string }) {
  return (
    <div className={cn('grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4', className)}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="aspect-square rounded-xl bg-white/[0.04] border border-white/[0.06] shimmer" />
      ))}
    </div>
  )
}

export function SkeletonListItem({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-4 p-4 bg-white/[0.03] border border-white/[0.06] rounded-xl', className)}>
      <div className="w-12 h-12 rounded-lg bg-white/[0.06] shimmer flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-2/5 rounded-md bg-white/[0.06] shimmer" />
        <div className="h-3 w-3/5 rounded-md bg-white/[0.04] shimmer" />
      </div>
      <div className="h-5 w-16 rounded-full bg-white/[0.06] shimmer" />
    </div>
  )
}

export function SkeletonStatsRow() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={cn(
            'h-4 rounded-md bg-white/[0.06] shimmer',
            i === lines - 1 && 'w-3/4'
          )}
        />
      ))}
    </div>
  )
}

export function SkeletonProjectCard() {
  return (
    <div className="bg-white/[0.04] border border-white/[0.06] rounded-xl overflow-hidden">
      <div className="h-40 bg-white/[0.06] shimmer" />
      <div className="p-4 space-y-3">
        <div className="h-5 w-3/4 rounded-md bg-white/[0.06] shimmer" />
        <div className="h-3 w-full rounded-md bg-white/[0.04] shimmer" />
        <div className="h-3 w-2/3 rounded-md bg-white/[0.04] shimmer" />
        <div className="flex items-center gap-2 pt-1">
          <div className="h-5 w-16 rounded-full bg-white/[0.06] shimmer" />
          <div className="h-5 w-20 rounded-full bg-white/[0.06] shimmer" />
        </div>
      </div>
    </div>
  )
}
