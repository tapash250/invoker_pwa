import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAppStore } from '@/store'
import { cn, getInitials } from '@/lib/utils'
import { Users, UserPlus, Shield, UserCog, User } from 'lucide-react'

const roleColors: Record<string, string> = {
  super_admin: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  admin: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
  manager: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  staff: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
}

const roleIcons = {
  super_admin: Shield,
  admin: Shield,
  manager: UserCog,
  staff: User
}

export function UsersPage() {
  const currentUser = useAppStore(s => s.currentUser)

  // Demo users
  const users = [
    { id: 1, name: 'Dr. Sarah Rahman', email: 'sarah@medflow.health', role: 'admin', avatar: '/assets/user-avatar.jpg', status: 'active' },
    { id: 2, name: 'Ahmad Khan', email: 'ahmad@medflow.health', role: 'manager', status: 'active' },
    { id: 3, name: 'Fatima Begum', email: 'fatima@medflow.health', role: 'staff', status: 'active' },
    { id: 4, name: 'Rahim Uddin', email: 'rahim@medflow.health', role: 'staff', status: 'offline' },
  ]

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Users & Roles</h1>
        <Button gradient className="gap-2">
          <UserPlus className="h-4 w-4" /> Invite
        </Button>
      </div>

      {/* Role Summary */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { role: 'admin', count: 1, label: 'Administrators' },
          { role: 'manager', count: 1, label: 'Managers' },
          { role: 'staff', count: 2, label: 'Staff Members' },
        ].map(r => (
          <Card key={r.role} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', roleColors[r.role].split(' ')[0])}>
                  <Users className={cn('h-5 w-5', roleColors[r.role].split(' ')[1])} />
                </div>
                <div>
                  <p className="text-lg font-bold text-[var(--text-primary)]">{r.count}</p>
                  <p className="text-xs text-[var(--text-muted)]">{r.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Users List */}
      <Card>
        <CardHeader><CardTitle className="text-base">Team Members</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {users.map(u => {
            const RoleIcon = roleIcons[u.role as keyof typeof roleIcons] || User
            return (
              <div key={u.id} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-elevated)]/50 hover:bg-[var(--bg-elevated)] transition-colors">
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-violet-400 to-pink-400 flex items-center justify-center text-white font-semibold text-sm shrink-0">
                  {getInitials(u.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)]">{u.name}</p>
                  <p className="text-xs text-[var(--text-muted)] truncate">{u.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge status={u.status} className="capitalize" />
                  <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-medium capitalize', roleColors[u.role])}>
                    {u.role.replace('_', ' ')}
                  </span>
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* Permissions Info */}
      <Card>
        <CardHeader><CardTitle className="text-base">Role Permissions</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {[
            { role: 'Super Admin', desc: 'Full system access, manage companies, billing, settings' },
            { role: 'Admin', desc: 'Manage invoices, certificates, reports, users within company' },
            { role: 'Manager', desc: 'Create and manage documents, view reports, limited user management' },
            { role: 'Staff', desc: 'Create invoices and certificates, view own documents only' },
          ].map(p => (
            <div key={p.role} className="flex items-start gap-3">
              <Shield className="h-4 w-4 text-[var(--accent-violet)] mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{p.role}</p>
                <p className="text-xs text-[var(--text-muted)]">{p.desc}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
