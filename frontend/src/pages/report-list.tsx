import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { useReportStore } from '@/store'
import { useInvoiceStore } from '@/store'
import { useCertificateStore } from '@/store'
import { formatDate, cn, formatCurrency } from '@/lib/utils'
import { Plus, Search, BarChart3, Download, Eye, Trash2, TrendingUp } from 'lucide-react'

export function ReportListPage() {
  const navigate = useNavigate()
  const reports = useReportStore(s => s.reports)
  const loadReports = useReportStore(s => s.loadReports)
  const deleteReport = useReportStore(s => s.deleteReport)
  const invoices = useInvoiceStore(s => s.invoices)
  const certificates = useCertificateStore(s => s.certificates)
  const [search, setSearch] = useState('')

  useEffect(() => { loadReports() }, [loadReports])

  const filtered = reports.filter(r =>
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.reportNumber.toLowerCase().includes(search.toLowerCase())
  )

  // Auto-generate summary metrics for display
  const totalRevenue = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.total, 0)
  const totalInvoices = invoices.length
  const totalCertificates = certificates.length
  const pendingPayments = invoices.filter(i => i.status === 'pending' || i.status === 'due').reduce((s, i) => s + i.total, 0)

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Reports</h1>
        <Button onClick={() => navigate('/reports/new')} gradient className="gap-2">
          <Plus className="h-4 w-4" /> New
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="bg-gradient-to-br from-violet-500/10 to-purple-500/10">
          <CardContent className="p-4">
            <TrendingUp className="h-5 w-5 text-violet-500 mb-2" />
            <p className="text-lg font-bold text-[var(--text-primary)]">{formatCurrency(totalRevenue)}</p>
            <p className="text-xs text-[var(--text-muted)]">Total Revenue</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-pink-500/10 to-rose-500/10">
          <CardContent className="p-4">
            <BarChart3 className="h-5 w-5 text-pink-500 mb-2" />
            <p className="text-lg font-bold text-[var(--text-primary)]">{totalInvoices}</p>
            <p className="text-xs text-[var(--text-muted)]">Invoices</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-amber-500/10 to-orange-500/10">
          <CardContent className="p-4">
            <BarChart3 className="h-5 w-5 text-amber-500 mb-2" />
            <p className="text-lg font-bold text-[var(--text-primary)]">{totalCertificates}</p>
            <p className="text-xs text-[var(--text-muted)]">Certificates</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-500/10 to-rose-500/10">
          <CardContent className="p-4">
            <TrendingUp className="h-5 w-5 text-red-500 mb-2" />
            <p className="text-lg font-bold text-[var(--text-primary)]">{formatCurrency(pendingPayments)}</p>
            <p className="text-xs text-[var(--text-muted)]">Pending</p>
          </CardContent>
        </Card>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
        <Input placeholder="Search reports..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
      </div>

      <div className="space-y-3">
        {filtered.map(report => (
          <Card key={report.id} className="hover:shadow-md transition-all cursor-pointer active:scale-[0.99]" onClick={() => navigate(`/reports/${report.id}`)}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-[var(--accent-orange)]" />
                    <span className="text-sm font-semibold text-[var(--text-primary)]">{report.reportNumber}</span>
                    <Badge status={report.status} />
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] mt-1">{report.title}</p>
                  <p className="text-xs text-[var(--text-muted)]">{formatDate(report.createdAt)} • {report.category} • {report.sections.length} sections</p>
                </div>
                <div className="flex gap-1 ml-3">
                  <button onClick={e => { e.stopPropagation(); navigate(`/reports/${report.id}`) }} className="p-1.5 rounded-lg hover:bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                    <Eye className="h-4 w-4" />
                  </button>
                  <button onClick={e => { e.stopPropagation(); deleteReport(report.id!) }} className="p-1.5 rounded-lg hover:bg-red-50 text-red-400">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <BarChart3 className="h-12 w-12 text-[var(--text-muted)] mx-auto mb-3 opacity-50" />
            <p className="text-[var(--text-muted)]">No reports found</p>
            <Button variant="outline" className="mt-4" onClick={() => navigate('/reports/new')}>
              Generate your first report
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
