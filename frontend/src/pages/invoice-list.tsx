import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useInvoiceStore } from '@/store'
import { useAppStore } from '@/store'
import { formatCurrency, formatDate, cn } from '@/lib/utils'
import { Plus, Search, FileText, Download, Eye, Trash2, Filter } from 'lucide-react'

export function InvoiceListPage() {
  const navigate = useNavigate()
  const invoices = useInvoiceStore(s => s.invoices)
  const loadInvoices = useInvoiceStore(s => s.loadInvoices)
  const deleteInvoice = useInvoiceStore(s => s.deleteInvoice)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => { loadInvoices() }, [loadInvoices])

  const filtered = invoices.filter(i => {
    const matchesSearch = i.clientName.toLowerCase().includes(search.toLowerCase()) ||
                         i.invoiceNumber.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' || i.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'paid', label: 'Paid' },
    { value: 'pending', label: 'Pending' },
    { value: 'due', label: 'Due' },
    { value: 'draft', label: 'Draft' },
    { value: 'overdue', label: 'Overdue' },
  ]

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Invoices</h1>
        <Button onClick={() => navigate('/invoices/new')} gradient className="gap-2">
          <Plus className="h-4 w-4" /> New
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
          <Input
            placeholder="Search invoices..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="w-36">
          {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
      </div>

      {/* Invoice Cards */}
      <div className="space-y-3">
        {filtered.map(invoice => (
          <Card key={invoice.id} className="hover:shadow-md transition-all cursor-pointer active:scale-[0.99]" onClick={() => navigate(`/invoices/${invoice.id}`)}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[var(--accent-violet)]" />
                    <span className="text-sm font-semibold text-[var(--text-primary)]">{invoice.invoiceNumber}</span>
                    <Badge status={invoice.status} />
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] mt-1 truncate">{invoice.clientName}</p>
                  <p className="text-xs text-[var(--text-muted)]">{formatDate(invoice.createdAt)} • {invoice.items.length} items</p>
                </div>
                <div className="text-right ml-3">
                  <p className="text-lg font-bold text-[var(--text-primary)]">{formatCurrency(invoice.total)}</p>
                  <div className="flex gap-1 mt-2">
                    <button
                      onClick={e => { e.stopPropagation(); navigate(`/invoices/${invoice.id}`) }}
                      className="p-1.5 rounded-lg hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] transition-colors"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); deleteInvoice(invoice.id!) }}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-[var(--text-muted)] mx-auto mb-3 opacity-50" />
            <p className="text-[var(--text-muted)]">No invoices found</p>
            <Button variant="outline" className="mt-4" onClick={() => navigate('/invoices/new')}>
              Create your first invoice
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
