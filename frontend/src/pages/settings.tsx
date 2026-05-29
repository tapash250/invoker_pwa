import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/hooks/use-theme'
import { useAppStore } from '@/store'
import { cn } from '@/lib/utils'
import { Moon, Sun, Globe, Bell, Shield, Database, Trash2 } from 'lucide-react'

export function SettingsPage() {
  const { theme, toggleTheme, isDark } = useTheme()
  const syncStatus = useAppStore(s => s.syncStatus)

  return (
    <div className="space-y-4 pb-4">
      <h1 className="text-2xl font-bold text-[var(--text-primary)]">Settings</h1>

      {/* Appearance */}
      <Card>
        <CardHeader><CardTitle className="text-base">Appearance</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <button
            onClick={toggleTheme}
            className={cn(
              'flex items-center gap-3 w-full p-3 rounded-xl border transition-all',
              'border-[var(--border-color)] hover:border-[var(--accent-violet)] hover:bg-violet-50 dark:hover:bg-violet-900/20'
            )}
          >
            <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] flex items-center justify-center">
              {isDark ? <Sun className="h-5 w-5 text-amber-500" /> : <Moon className="h-5 w-5 text-violet-500" />}
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-medium text-[var(--text-primary)]">Theme</p>
              <p className="text-xs text-[var(--text-muted)]">{isDark ? 'Dark mode active' : 'Light mode active'}</p>
            </div>
            <div className={cn(
              'w-12 h-6 rounded-full transition-colors relative',
              isDark ? 'bg-[var(--accent-violet)]' : 'bg-[var(--border-color)]'
            )}>
              <div className={cn(
                'absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform',
                isDark ? 'left-6' : 'left-0.5'
              )} />
            </div>
          </button>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader><CardTitle className="text-base">Notifications</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {[
            { icon: Bell, label: 'Push Notifications', desc: 'Receive alerts for new invoices and payments', active: true },
            { icon: Globe, label: 'Email Notifications', desc: 'Send copies to your email address', active: false },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] flex items-center justify-center">
                <item.icon className="h-5 w-5 text-[var(--accent-violet)]" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-[var(--text-primary)]">{item.label}</p>
                <p className="text-xs text-[var(--text-muted)]">{item.desc}</p>
              </div>
              <div className={cn(
                'w-12 h-6 rounded-full transition-colors relative',
                item.active ? 'bg-[var(--accent-violet)]' : 'bg-[var(--border-color)]'
              )}>
                <div className={cn(
                  'absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform',
                  item.active ? 'left-6' : 'left-0.5'
                )} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Data */}
      <Card>
        <CardHeader><CardTitle className="text-base">Data & Sync</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] flex items-center justify-center">
              <Database className="h-5 w-5 text-[var(--accent-violet)]" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-[var(--text-primary)]">Sync Status</p>
              <p className="text-xs text-[var(--text-muted)] capitalize">{syncStatus}</p>
            </div>
            <Button size="sm" variant="outline">Sync Now</Button>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
              <Trash2 className="h-5 w-5 text-red-500" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-[var(--text-primary)]">Clear Local Data</p>
              <p className="text-xs text-[var(--text-muted)]">Delete all offline cached data</p>
            </div>
            <Button size="sm" variant="danger">Clear</Button>
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card>
        <CardHeader><CardTitle className="text-base">Security</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] flex items-center justify-center">
              <Shield className="h-5 w-5 text-[var(--accent-violet)]" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-[var(--text-primary)]">Biometric Lock</p>
              <p className="text-xs text-[var(--text-muted)]">Require fingerprint to open app</p>
            </div>
            <div className="w-12 h-6 rounded-full bg-[var(--border-color)] relative">
              <div className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
