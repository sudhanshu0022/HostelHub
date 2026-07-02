import type { HTMLAttributes } from 'react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'
  pill?: boolean
}

export default function Badge({
  className,
  variant = 'primary',
  pill = true,
  children,
  ...props
}: BadgeProps) {
  const baseStyles = 'inline-flex items-center font-semibold text-[10px] leading-none uppercase tracking-wider'
  
  const variants = {
    primary: 'bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-400 border border-primary-200/50 dark:border-primary-800/40',
    secondary: 'bg-secondary-50 dark:bg-secondary-950/40 text-secondary-700 dark:text-secondary-400 border border-secondary-200/50 dark:border-secondary-800/40',
    accent: 'bg-accent-50 dark:bg-accent-950/40 text-accent-700 dark:text-accent-400 border border-accent-200/50 dark:border-accent-800/40',
    success: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-450 border border-emerald-200/50 dark:border-emerald-800/40',
    warning: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-450 border border-amber-200/50 dark:border-amber-800/40',
    danger: 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-200/50 dark:border-red-800/40',
    info: 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-400 border border-cyan-200/50 dark:border-cyan-800/40',
    neutral: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-250 dark:border-gray-700',
  }

  const shapes = pill ? 'rounded-full px-2.5 py-1' : 'rounded-lg px-2 py-0.5'

  return (
    <span
      className={twMerge(
        clsx(
          baseStyles,
          variants[variant],
          shapes,
          className
        )
      )}
      {...props}
    >
      {children}
    </span>
  )
}
