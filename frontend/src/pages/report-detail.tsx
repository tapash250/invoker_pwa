import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useReportStore } from '@/store'
import { useToast } from '@/hooks/use-toast'
import { db } from '@/lib/db'
import { generateReportPDF, downloadBlob } from '@/lib/pdf-engine'
import { formatDate, cn } from '@/lib/utils'
import { ArrowLeft, Download, Printer, Edit, Trash2, BarChart3, FileText } from 'lucide-react'

export function ReportDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const reports = useReportStore(s => s.reports)
  const loadReports = useReportStore(s => s.loadReports)
  const deleteReport = useReportStore(s => s.deleteReport)
  const [generating, setGenerating] = useState(false)

  const report = reports.find(r => r.id === Number(id))

  useEffect(() => { loadReports() }, [loadReports])

  if (!report) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="h-12 w-12 text-[var(--text-muted)] mx-auto mb-3" />
        <p className="text-[var(--text-muted)]">Report not found</p>
        <Button className="mt-4" onClick={() => navigate('/reports')}>Back to Reports</Button>
      </div>
    )
  }

  const handleDownloadPDF = async () => {
    setGenerating(true)
    try {
      const company = await db.companies.get(report.companyId)
      if (!company) throw new Error('Company not found')
      const blob = await generateReportPDF(report, company)
      downloadBlob(blob, `${report.reportNumber}.pdf`)
      toast.success('Report PDF downloaded')
    } catch (err) {
      toast.error('Failed to generate PDF')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/reports')} className="p-2 rounded-xl hover:bg-[var(--bg-elevated)] transition-colors">
          <ArrowLeft className="h-5 w-5 text-[var(--text-secondary)]" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-[var(--text-primary)]">{report.title}</h1>
          <p className="text-xs text-[var(--text-muted)]">{report.reportNumber} • {formatDate(report.createdAt)}</p>
        </div>
        <Badge status={report.status} />
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        <Button size="sm" variant="secondary" className="gap-1.5 whitespace-nowrap" onClick={handleDownloadPDF} loading={generating}>
          <Download className="h-4 w-4" /> PDF
        </Button>
        <Button size="sm" variant="secondary" className="gap-1.5 whitespace-nowrap">
          <Printer className="h-4 w-4" /> Print
        </Button>
        <Button size="sm" variant="secondary" className="gap-1.5 whitespace-nowrap" onClick={() => navigate(`/reports/${id}/edit`)}>
          <Edit className="h-4 w-4" /> Edit
        </Button>
        <Button size="sm" variant="danger" className="gap-1.5 whitespace-nowrap" onClick={() => { deleteReport(report.id!); navigate('/reports') }}>
          <Trash2 className="h-4 w-4" /> Delete
        </Button>
      </div>

      {/* Summary */}
      {report.summary && (
        <Card className="bg-gradient-to-r from-violet-500/5 to-pink-500/5">
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">Executive Summary</h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{report.summary}</p>
          </CardContent>
        </Card>
      )}

      {/* Metrics */}
      {Object.keys(report.metrics).length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Key Metrics</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {Object.entries(report.metrics).map(([key, value]) => (
                <div key={key} className="p-3 rounded-xl bg-[var(--bg-elevated)] text-center">
                  <p className="text-lg font-bold text-[var(--accent-violet)]">{value.toLocaleString()}</p>
                  <p className="text-[10px] text-[var(--text-muted)] uppercase">{key.replace(/_/g, ' ')}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sections */}
      <div className="space-y-3">
        {report.sections.map((section, i) => (
          <Card key={section.id}>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[var(--accent-violet)]/10 text-[var(--accent-violet)] text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                {section.heading}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {section.type === 'text' && (
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{section.content}</p>
              )}
              {section.type === 'table' && section.data && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border-color)]">
                        {Object.keys(section.data[0] || {}).map(h => (
                          <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-[var(--text-muted)] uppercase">{h.replace(/_/g, ' ')}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(section.data as any[]).map((row, ri) => (
                        <tr key={ri} className="border-b border-[var(--border-color)] last:border-0">
                          {Object.values(row).map((v: any, vi) => (
                            <td key={vi} className="py-2 px-3 text-[var(--text-primary)]">{String(v)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
