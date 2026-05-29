import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAppStore } from '@/store'
import { useInvoiceStore } from '@/store'
import { useCertificateStore } from '@/store'
import { useActivityStore } from '@/store'
import { db } from '@/lib/db'
import { formatCurrency, formatRelativeTime, getStatusColor, cn } from '@/lib/utils'
import {
  TrendingUp, TrendingDown, FileText, Award, BarChart3,
  Plus, ArrowRight, Activity, DollarSign, Users, Clock
} from 'lucide-react'

export function DashboardPage() {
  const navigate = useNavigate()
  const currentCompany = useAppStore(s => s.currentCompany)
  const currentUser = useAppStore(s => s.currentUser)
  const invoices = useInvoiceStore(s => s.invoices)
  const certificates = useCertificateStore(s => s.certificates)
  const loadInvoices = useInvoiceStore(s => s.loadInvoices)
  const loadCertificates = useCertificateStore(s => s.loadCertificates)
  const logs = useActivityStore(s => s.logs)
  const loadLogs = useActivityStore(s => s.loadLogs)

  const [stats, setStats] = useState({
    revenue: 0, invoices: 0, pending: 0, certificates: 0, growth: 12.5
  })

  useEffect(() => {
    loadInvoices()
    loadCertificates()
  }, [loadInvoices, loadCertificates])

  useEffect(() => {
    if (currentCompany) loadLogs(currentCompany.id!)
  }, [currentCompany, loadLogs])

  useEffect(() => {
    const revenue = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.total, 0)
    const pending = invoices.filter(i => i.status === 'pending' || i.status === 'due').length
    setStats({
      revenue,
      invoices: invoices.length,
      pending,
      certificates: certificates.length,
      growth: 12.5
    })
  }, [invoices, certificates])

  const quickActions = [
    { label: 'New Invoice', icon: FileText, path: '/invoices/new', color: 'from-violet-500 to-purple-600' },
    { label: 'Certificate', icon: Award, path: '/certificates/new', color: 'from-pink-500 to-rose-500' },
    { label: 'Report', icon: BarChart3, path: '/reports/new', color: 'from-orange-500 to-amber-500' },
  ]

  return (
    <div className="space-y-5 pb-4">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Welcome back, {currentUser?.name.split(' ')[0] || 'Doctor'}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            {currentCompany?.name || 'Your Business'}
          </p>
        </div>
        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-violet-400 to-pink-400 flex items-center justify-center text-white font-semibold shadow-lg">
          {currentUser?.name ? currentUser.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'DR'}
        </div>
      </div>

      {/* Revenue Card */}
      <Card className="bg-gradient-to-br from-violet-500/10 to-pink-500/10 border-violet-200 dark:border-violet-800/30">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-muted)]">Total Revenue</p>
              <p className="text-3xl font-bold text-[var(--text-primary)] mt-1">
                {formatCurrency(stats.revenue)}
              </p>
              <div className="flex items-center gap-1 mt-2">
                <TrendingUp className="h-4 w-4 text-emerald-500" />
                <span className="text-sm font-medium text-emerald-600">+{stats.growth}%</span>
                <span className="text-xs text-[var(--text-muted)]">this month</span>
              </div>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-r from-violet-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <DollarSign className="h-7 w-7 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4 text-center">
            <FileText className="h-6 w-6 text-[var(--accent-violet)] mx-auto mb-2" />
            <p className="text-xl font-bold text-[var(--text-primary)]">{stats.invoices}</p>
            <p className="text-xs text-[var(--text-muted)]">Invoices</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4 text-center">
            <Clock className="h-6 w-6 text-amber-500 mx-auto mb-2" />
            <p className="text-xl font-bold text-[var(--text-primary)]">{stats.pending}</p>
            <p className="text-xs text-[var(--text-muted)]">Pending</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4 text-center">
            <Award className="h-6 w-6 text-pink-500 mx-auto mb-2" />
            <p className="text-xl font-bold text-[var(--text-primary)]">{stats.certificates}</p>
            <p className="text-xs text-[var(--text-muted)]">Certificates</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-3">Quick Actions</h2>
        <div className="grid grid-cols-3 gap-3">
          {quickActions.map((action) => (
            <button
              key={action.label}
              onClick={() => navigate(action.path)}
              className={cn(
                'flex flex-col items-center gap-2 p-4 rounded-2xl',
                'bg-gradient-to-br text-white shadow-lg',
                'active:scale-95 transition-all duration-200 hover:shadow-xl',
                action.color
              )}
            >
              <action.icon className="h-6 w-6" />
              <span className="text-xs font-medium">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Recent Activity</h2>
          <button onClick={() => navigate('/invoices')} className="text-xs text-[var(--accent-violet)] font-medium flex items-center gap-0.5">
            View All <ArrowRight className="h-3 w-3" />
          </button>
        </div>
        <div className="space-y-2">
          {logs.slice(0, 5).map((log, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:shadow-sm transition-shadow">
              <div className={cn(
                'w-9 h-9 rounded-lg flex items-center justify-center',
                log.action.includes('invoice') ? 'bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400' :
                log.action.includes('certificate') ? 'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400' :
                log.action.includes('payment') ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' :
                'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
              )}>
                <Activity className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[var(--text-primary)] capitalize">
                  {log.action.replace(/_/g, ' ')}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {formatRelativeTime(log.createdAt)}
                </p>
              </div>
              {log.metadata && typeof log.metadata === 'object' && 'amount' in log.metadata && (
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {formatCurrency(log.metadata.amount as number)}
                </span>
              )}
            </div>
          ))}
          {logs.length === 0 && (
            <div className="text-center py-8 text-[var(--text-muted)]">
              <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No recent activity</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
