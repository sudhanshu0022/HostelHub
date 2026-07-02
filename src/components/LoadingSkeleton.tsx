import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export interface SkeletonProps {
  className?: string
  circle?: boolean
}

export function Skeleton({ className, circle = false }: SkeletonProps) {
  return (
    <div
      className={twMerge(
        clsx(
          'animate-pulse bg-gray-250 dark:bg-gray-800',
          circle ? 'rounded-full' : 'rounded-lg',
          className
        )
      )}
    ></div>
  )
}

export function CardSkeleton() {
  return (
    <div className="rounded-2xl border border-gray-200/50 dark:border-gray-800/40 p-6 space-y-4 bg-white/70 dark:bg-gray-900/60 backdrop-blur-glass">
      <div className="flex items-center gap-3">
        <Skeleton className="w-10 h-10" circle />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4.5 w-1/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      <Skeleton className="h-10 w-full" />
    </div>
  )
}

export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-4 w-full">
      {/* Header Skeleton */}
      <div className="flex gap-4 items-center py-3 border-b border-gray-200 dark:border-gray-800">
        {Array.from({ length: cols }).map((_, idx) => (
          <Skeleton key={idx} className="h-4 flex-1" />
        ))}
      </div>
      {/* Rows Skeleton */}
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="flex gap-4 items-center py-4 border-b border-gray-100 dark:border-gray-900">
          {Array.from({ length: cols }).map((_, cIdx) => (
            <Skeleton key={cIdx} className="h-3.5 flex-1" />
          ))}
        </div>
      ))}
    </div>
  )
}

export function ListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3 w-full">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="flex items-center gap-3 p-3 border border-gray-150/50 dark:border-gray-850/50 rounded-xl bg-white/30 dark:bg-gray-900/30">
          <Skeleton className="w-8 h-8" circle />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  )
}
