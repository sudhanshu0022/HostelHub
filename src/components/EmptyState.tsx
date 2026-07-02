import type { ReactNode } from 'react'

export interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description: string
  action?: ReactNode
}

export default function EmptyState({
  icon = '📂',
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-800 bg-white/30 dark:bg-gray-900/10 backdrop-blur-sm">
      <div className="text-4xl mb-4 text-gray-400 dark:text-gray-650">{icon}</div>
      <h3 className="font-sans font-bold text-base text-gray-900 dark:text-white mb-1.5 tracking-tight">
        {title}
      </h3>
      <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mb-6 leading-relaxed">
        {description}
      </p>
      {action && <div className="flex justify-center">{action}</div>}
    </div>
  )
}
