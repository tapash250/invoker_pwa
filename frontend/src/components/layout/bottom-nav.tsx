import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { LayoutDashboard, FileText, Menu, Award, BarChart3 } from 'lucide-react'
import { useAppStore } from '@/store'

const tabs = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/invoices', label: 'Invoice', icon: FileText },
  { path: '/menu', label: 'Menu', icon: Menu, isCenter: true },
  { path: '/certificates', label: 'Certificate', icon: Award },
  { path: '/reports', label: 'Reports', icon: BarChart3 },
]

export function BottomNav() {
  const location = useLocation()
  const toggleSidebar = useAppStore(s => s.toggleSidebar)
  const isDark = useAppStore(s => s.theme) === 'dark'

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bottom-nav-glass safe-area-pb">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {tabs.map((tab) => {
          const isActive = tab.path === '/' ? location.pathname === '/' : location.pathname.startsWith(tab.path)
          const Icon = tab.icon

          if (tab.isCenter) {
            return (
              <button
                key={tab.path}
                onClick={toggleSidebar}
                className={cn(
                  'relative -mt-6 flex items-center justify-center w-14 h-14 rounded-full',
                  'bg-gradient-to-r from-violet-500 via-pink-500 to-orange-400',
                  'shadow-lg shadow-violet-500/30 hover:shadow-xl hover:shadow-violet-500/40',
                  'active:scale-95 transition-all duration-200',
                  'border-4 border-[var(--bg-primary)]'
                )}
              >
                <Icon className="h-6 w-6 text-white" />
                <span className="absolute -bottom-5 text-[10px] font-medium text-[var(--text-secondary)]">Menu</span>
              </button>
            )
          }

          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 w-16 h-full rounded-xl',
                'transition-all duration-200',
                isActive
                  ? 'text-[var(--accent-violet)] -translate-y-1'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              )}
            >
              <div className={cn(
                'relative p-1.5 rounded-xl transition-all duration-200',
                isActive && 'bg-violet-100 dark:bg-violet-900/30'
              )}>
                <Icon className={cn('h-5 w-5 transition-all', isActive && 'drop-shadow-[0_0_8px_rgba(139,92,246,0.4)]')} />
              </div>
              <span className={cn(
                'text-[10px] font-medium transition-all',
                isActive ? 'opacity-100' : 'opacity-70'
              )}>
                {tab.label}
              </span>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
