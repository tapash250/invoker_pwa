import React from 'react'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store'
import { useOnlineStatus } from '@/hooks/use-online'
import { Bell, Search, Wifi, WifiOff, RefreshCw } from 'lucide-react'

export function Header() {
  const syncStatus = useAppStore(s => s.syncStatus)
  const notifications = useAppStore(s => s.notifications)
  const unreadCount = notifications.filter(n => !n.read).length
  const online = useOnlineStatus()

  return (
    <header className="sticky top-0 z-30 bg-[var(--bg-primary)]/80 backdrop-blur-xl border-b border-[var(--border-color)]">
      <div className="flex items-center justify-between h-14 px-4 max-w-lg mx-auto">
        {/* Search */}
        <div className="flex-1 max-w-[200px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search..."
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-violet)]/20"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 ml-3">
          {/* Sync Status */}
          <div className={cn(
            'flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium',
            syncStatus === 'online' ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400' :
            syncStatus === 'syncing' ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400' :
            'text-gray-500 bg-gray-100 dark:bg-gray-800 dark:text-gray-400'
          )}>
            {syncStatus === 'syncing' ? (
              <RefreshCw className="h-3 w-3 animate-spin" />
            ) : online ? (
              <Wifi className="h-3 w-3" />
            ) : (
              <WifiOff className="h-3 w-3" />
            )}
            <span className="hidden sm:inline">{syncStatus === 'online' ? 'Synced' : syncStatus === 'syncing' ? 'Syncing...' : 'Offline'}</span>
          </div>

          {/* Notifications */}
          <button className="relative p-2 rounded-xl hover:bg-[var(--bg-elevated)] transition-colors animated-button">
            <Bell className="h-5 w-5 text-[var(--text-secondary)]" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 h-4 min-w-[16px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
