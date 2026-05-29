import React from 'react'
import { cn } from '@/lib/utils'

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        'flex h-11 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-2',
        'text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]',
        'focus:outline-none focus:ring-2 focus:ring-[var(--accent-violet)]/30 focus:border-[var(--accent-violet)]',
        'transition-all duration-150',
        className
      )}
      {...props}
    />
  )
)
Input.displayName = 'Input'
