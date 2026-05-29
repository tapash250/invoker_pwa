import React, { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { cn, getInitials } from '@/lib/utils'
import { useAppStore } from '@/store'
import { useTheme } from '@/hooks/use-theme'
import {
  X, LayoutDashboard, FileText, Award, BarChart3, Settings,
  Users, Building2, Moon, Sun, LogOut, ChevronRight
} from 'lucide-react'

const menuItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/invoices', label: 'Invoices', icon: FileText },
  { path: '/certificates', label: 'Certificates', icon: Award },
  { path: '/reports', label: 'Reports', icon: BarChart3 },
  { path: '/company', label: 'Company', icon: Building2 },
  { path: '/users', label: 'Users & Roles', icon: Users },
  { path: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const open = useAppStore(s => s.sidebarOpen)
  const toggle = useAppStore(s => s.toggleSidebar)
  const { theme, toggleTheme, isDark } = useTheme()
  const currentUser = useAppStore(s => s.currentUser)
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      const handleEscape = (e: KeyboardEvent) => { if (e.key === 'Escape') toggle() }
      document.addEventListener('keydown', handleEscape)
      return () => {
        document.body.style.overflow = ''
        document.removeEventListener('keydown', handleEscape)
      }
    }
  }, [open, toggle])

  return (
    <>
      {/* Overlay */}
      <div
        ref={overlayRef}
        onClick={toggle}
        className={cn(
          'fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300',
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
      />

      {/* Drawer */}
      <aside className={cn(
        'fixed top-0 left-0 z-50 h-full w-[280px] bg-[var(--bg-sidebar)]',
        'transform transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
        open ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 flex items-center justify-center">
              <span className="text-white font-bold text-lg">I</span>
            </div>
            <div>
              <h1 className="text-white font-semibold text-sm">Invoker</h1>
              <p className="text-white/50 text-xs">Business Suite</p>
            </div>
          </div>
          <button onClick={toggle} className="text-white/50 hover:text-white transition-colors p-1">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User */}
        {currentUser && (
          <div className="p-4 mx-4 mt-4 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-violet-400 to-pink-400 flex items-center justify-center text-white font-semibold text-sm">
                {getInitials(currentUser.name)}
              </div>
              <div className="min-w-0">
                <p className="text-white text-sm font-medium truncate">{currentUser.name}</p>
                <p className="text-white/50 text-xs capitalize">{currentUser.role.replace('_', ' ')}</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="p-4 space-y-1 mt-2">
          {menuItems.map((item, i) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={toggle}
                className={({ isActive }) => cn(
                  'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150',
                  'hover:bg-white/10 group',
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-white/60'
                )}
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <Icon className="h-5 w-5" />
                <span className="flex-1">{item.label}</span>
                <ChevronRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </NavLink>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10">
          <button
            onClick={toggleTheme}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm text-white/60 hover:bg-white/10 transition-all"
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          <button className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-all mt-1">
            <LogOut className="h-5 w-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  )
}
