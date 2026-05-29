import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useReportStore } from '@/store'
import { useAppStore } from '@/store'
import { useInvoiceStore } from '@/store'
import { useCertificateStore } from '@/store'
import { useToast } from '@/hooks/use-toast'
import { generateReportNumber, generateId, cn } from '@/lib/utils'
import { ArrowLeft, Save, BarChart3, Plus, Trash2, FileText } from 'lucide-react'

interface FormSection {
  id: string
  heading: string
  content: string
  type: 'text' | 'table' | 'chart'
}

export function ReportFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const currentUser = useAppStore(s => s.currentUser)
  const currentCompany = useAppStore(s => s.currentCompany)
  const addReport = useReportStore(s => s.addReport)
  const updateReport = useReportStore(s => s.updateReport)
  const reports = useReportStore(s => s.reports)
  const loadReports = useReportStore(s => s.loadReports)
  const invoices = useInvoiceStore(s => s.invoices)
  const certificates = useCertificateStore(s => s.certificates)

  const isEdit = Boolean(id)
  const existing = isEdit ? reports.find(r => r.id === Number(id)) : null

  const [title, setTitle] = useState(existing?.title || '')
  const [category, setCategory] = useState(existing?.category || 'financial')
  const [template, setTemplate] = useState<'executive' | 'detailed' | 'compact'>(existing?.template || 'executive')
  const [summary, setSummary] = useState(existing?.summary || '')
  const [sections, setSections] = useState<FormSection[]>(existing?.sections.map(s => ({ id: s.id, heading: s.heading, content: s.content, type: s.type })) || [])
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadReports() }, [loadReports])

  const addSection = () => {
    setSections([...sections, { id: generateId('sec'), heading: '', content: '', type: 'text' }])
  }

  const updateSection = (id: string, field: keyof FormSection, value: string) => {
    setSections(sections.map(s => s.id === id ? { ...s, [field]: value } : s))
  }

  const removeSection = (id: string) => {
    setSections(sections.filter(s => s.id !== id))
  }

  // Auto-generate financial report metrics
  const generateMetrics = () => {
    const totalRevenue = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.total, 0)
    const totalPending = invoices.filter(i => i.status === 'pending' || i.status === 'due').reduce((s, i) => s + i.total, 0)
    const totalInvoices = invoices.length
    const paidInvoices = invoices.filter(i => i.status === 'paid').length
    const totalCertificates = certificates.length
    return {
      total_revenue: totalRevenue,
      total_pending: totalPending,
      total_invoices: totalInvoices,
      paid_invoices: paidInvoices,
      collection_rate: totalInvoices > 0 ? Math.round((paidInvoices / totalInvoices) * 100) : 0,
      total_certificates: totalCertificates
    }
  }

  const handleSave = async (status: 'draft' | 'generated' = 'draft') => {
    if (!currentUser || !currentCompany) {
      toast.error('Please log in first')
      return
    }
    if (!title.trim()) {
      toast.error('Report title is required')
      return
    }

    setSaving(true)
    try {
      const metrics = generateMetrics()
      const reportData = {
        reportNumber: existing?.reportNumber || generateReportNumber(currentCompany.id!),
        companyId: currentCompany.id!,
        branchId: currentUser.branchId,
        title: title.trim(),
        category,
        template,
        summary: summary.trim() || undefined,
        sections: sections.map(s => ({
          id: s.id,
          heading: s.heading,
          content: s.content,
          type: s.type,
          data: s.type === 'table' ? [] : undefined
        })),
        metrics,
        status,
        createdBy: currentUser.id!,
        createdAt: existing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        syncStatus: 'pending' as const
      }

      if (isEdit && existing) {
        await updateReport(existing.id!, reportData)
        toast.success('Report updated')
      } else {
        const newId = await addReport(reportData)
        toast.success('Report generated')
        navigate(`/reports/${newId}`)
        return
      }
      navigate('/reports')
    } catch (err) {
      toast.error('Failed to save report')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/reports')} className="p-2 rounded-xl hover:bg-[var(--bg-elevated)] transition-colors">
          <ArrowLeft className="h-5 w-5 text-[var(--text-secondary)]" />
        </button>
        <h1 className="text-xl font-bold text-[var(--text-primary)]">{isEdit ? 'Edit Report' : 'New Report'}</h1>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Report Information</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Input placeholder="Report Title *" value={title} onChange={e => setTitle(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--text-muted)] mb-1 block">Category</label>
              <Select value={category} onChange={e => setCategory(e.target.value)}>
                <option value="financial">Financial</option>
                <option value="operational">Operational</option>
                <option value="medical">Medical</option>
                <option value="compliance">Compliance</option>
                <option value="custom">Custom</option>
              </Select>
            </div>
            <div>
              <label className="text-xs text-[var(--text-muted)] mb-1 block">Template</label>
              <Select value={template} onChange={e => setTemplate(e.target.value as any)}>
                <option value="executive">Executive Summary</option>
                <option value="detailed">Detailed Analysis</option>
                <option value="compact">Compact Overview</option>
              </Select>
            </div>
          </div>
          <textarea
            placeholder="Executive Summary (optional)"
            value={summary}
            onChange={e => setSummary(e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-violet)]/30 resize-none"
          />
        </CardContent>
      </Card>

      {/* Sections */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Sections</CardTitle>
          <Button size="sm" variant="outline" onClick={addSection} className="gap-1">
            <Plus className="h-4 w-4" /> Add Section
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {sections.length === 0 && (
            <div className="text-center py-6 text-[var(--text-muted)]">
              <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No sections added yet</p>
            </div>
          )}
          {sections.map((section, index) => (
            <div key={section.id} className="p-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)]/50 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[var(--accent-violet)]/10 text-[var(--accent-violet)] text-xs font-bold flex items-center justify-center shrink-0">
                  {index + 1}
                </span>
                <Input
                  placeholder="Section heading"
                  value={section.heading}
                  onChange={e => updateSection(section.id, 'heading', e.target.value)}
                  className="flex-1"
                />
                <Select
                  value={section.type}
                  onChange={e => updateSection(section.id, 'type', e.target.value)}
                  className="w-28"
                >
                  <option value="text">Text</option>
                  <option value="table">Table</option>
                  <option value="chart">Chart</option>
                </Select>
                <button onClick={() => removeSection(section.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-400">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea
                placeholder="Section content..."
                value={section.content}
                onChange={e => updateSection(section.id, 'content', e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-violet)]/30 resize-none"
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex gap-3 pt-2">
        <Button variant="secondary" className="flex-1 gap-2" onClick={() => handleSave('draft')} loading={saving}>
          <Save className="h-4 w-4" /> Save Draft
        </Button>
        <Button gradient className="flex-1 gap-2" onClick={() => handleSave('generated')} loading={saving}>
          <BarChart3 className="h-4 w-4" /> Generate Report
        </Button>
      </div>
    </div>
  )
}
