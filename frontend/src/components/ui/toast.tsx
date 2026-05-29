import React, { useEffect } from 'react'
import { useAppStore } from '@/store'
import { cn, formatRelativeTime } from '@/lib/utils'
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react'

export function ToastContainer() {
  const notifications = useAppStore(s => s.notifications)
  const dismiss = useAppStore(s => s.dismissNotification)

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-sm">
      {notifications.slice(0, 5).map(n => (
        <ToastItem key={n.id} notification={n} onDismiss={() => dismiss(n.id)} />
      ))}
    </div>
  )
}

function ToastItem({ notification, onDismiss }: { notification: any; onDismiss: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 5000)
    return () => clearTimeout(timer)
  }, [onDismiss])

  const icons = {
    success: <CheckCircle className="h-5 w-5 text-emerald-500" />,
    error: <AlertCircle className="h-5 w-5 text-red-500" />,
    warning: <AlertTriangle className="h-5 w-5 text-amber-500" />,
    info: <Info className="h-5 w-5 text-blue-500" />
  }

  const borders = {
    success: 'border-l-emerald-500',
    error: 'border-l-red-500',
    warning: 'border-l-amber-500',
    info: 'border-l-blue-500'
  }

  return (
    <div className={cn(
      'animate-toast-in flex items-start gap-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] border-l-4 p-4 shadow-lg',
      borders[notification.type as keyof typeof borders]
    )}>
      {icons[notification.type as keyof typeof icons]}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-[var(--text-primary)]">{notification.title}</p>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">{notification.message}</p>
        <p className="text-[10px] text-[var(--text-muted)] mt-1">{formatRelativeTime(notification.timestamp)}</p>
      </div>
      <button onClick={onDismiss} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
