import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { Confetti } from '@/components/ui/confetti'
import { useInvoiceStore } from '@/store'
import { useAppStore } from '@/store'
import { useToast } from '@/hooks/use-toast'
import { db } from '@/lib/db'
import { generateInvoicePDF, downloadBlob } from '@/lib/pdf-engine'
import { formatCurrency, formatDate, cn, calculateInvoiceTotals } from '@/lib/utils'
import {
  ArrowLeft, Download, Printer, Share2, Edit, Trash2,
  CheckCircle, Clock, AlertCircle, QrCode, CreditCard
} from 'lucide-react'

export function InvoiceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const invoices = useInvoiceStore(s => s.invoices)
  const loadInvoices = useInvoiceStore(s => s.loadInvoices)
  const deleteInvoice = useInvoiceStore(s => s.deleteInvoice)
  const [showPayment, setShowPayment] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [generating, setGenerating] = useState(false)

  const invoice = invoices.find(i => i.id === Number(id))

  useEffect(() => { loadInvoices() }, [loadInvoices])

  if (!invoice) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-[var(--text-muted)] mx-auto mb-3" />
        <p className="text-[var(--text-muted)]">Invoice not found</p>
        <Button className="mt-4" onClick={() => navigate('/invoices')}>Back to Invoices</Button>
      </div>
    )
  }

  const handleDownloadPDF = async () => {
    setGenerating(true)
    try {
      const company = await db.companies.get(invoice.companyId)
      if (!company) throw new Error('Company not found')
      const blob = await generateInvoicePDF(invoice, company)
      downloadBlob(blob, `${invoice.invoiceNumber}.pdf`)
      toast.success('PDF downloaded successfully')
    } catch (err) {
      toast.error('Failed to generate PDF')
    } finally {
      setGenerating(false)
    }
  }

  const handlePayment = async () => {
    const payment = {
      id: `pay-${Date.now()}`,
      amount: invoice.total,
      method: 'cash' as const,
      transactionId: `CASH-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      paidAt: new Date().toISOString(),
      notes: 'Cash payment recorded'
    }

    const updated = {
      ...invoice,
      status: 'paid' as const,
      paymentMethod: 'cash' as const,
      payments: [...invoice.payments, payment]
    }

    await db.invoices.update(invoice.id!, updated)
    await loadInvoices()
    setShowPayment(false)
    setShowConfetti(true)
    toast.success(`Cash payment of ${formatCurrency(invoice.total)} recorded!`)
    setTimeout(() => setShowConfetti(false), 1500)
  }

  const remaining = invoice.total - invoice.payments.reduce((s, p) => s + p.amount, 0)

  return (
    <div className="space-y-4 pb-4">
      <Confetti active={showConfetti} />

      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/invoices')} className="p-2 rounded-xl hover:bg-[var(--bg-elevated)] transition-colors">
          <ArrowLeft className="h-5 w-5 text-[var(--text-secondary)]" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-[var(--text-primary)]">{invoice.invoiceNumber}</h1>
          <p className="text-xs text-[var(--text-muted)]">{formatDate(invoice.createdAt)}</p>
        </div>
        <Badge status={invoice.status} />
      </div>

      {/* Actions */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        <Button size="sm" variant="secondary" className="gap-1.5 whitespace-nowrap" onClick={handleDownloadPDF} loading={generating}>
          <Download className="h-4 w-4" /> PDF
        </Button>
        <Button size="sm" variant="secondary" className="gap-1.5 whitespace-nowrap" onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Print
        </Button>
        <Button size="sm" variant="secondary" className="gap-1.5 whitespace-nowrap">
          <Share2 className="h-4 w-4" /> Share
        </Button>
        <Button size="sm" variant="secondary" className="gap-1.5 whitespace-nowrap" onClick={() => navigate(`/invoices/${id}/edit`)}>
          <Edit className="h-4 w-4" /> Edit
        </Button>
        <Button size="sm" variant="danger" className="gap-1.5 whitespace-nowrap" onClick={() => { deleteInvoice(invoice.id!); navigate('/invoices') }}>
          <Trash2 className="h-4 w-4" /> Delete
        </Button>
      </div>

      {/* Client Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Bill To</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <p className="font-semibold text-[var(--text-primary)]">{invoice.clientName}</p>
          {invoice.clientEmail && <p className="text-sm text-[var(--text-muted)]">{invoice.clientEmail}</p>}
          {invoice.clientPhone && <p className="text-sm text-[var(--text-muted)]">{invoice.clientPhone}</p>}
          {invoice.clientAddress && <p className="text-sm text-[var(--text-muted)]">{invoice.clientAddress}</p>}
        </CardContent>
      </Card>

      {/* Items */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {invoice.items.map((item, i) => (
              <div key={item.id} className="flex items-center justify-between py-2 border-b border-[var(--border-color)] last:border-0">
                <div className="flex-1">
                  <p className="text-sm font-medium text-[var(--text-primary)]">{item.description}</p>
                  <p className="text-xs text-[var(--text-muted)]">{item.quantity} x {formatCurrency(item.unitPrice)}</p>
                </div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{formatCurrency(item.total)}</p>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="mt-4 pt-4 border-t border-[var(--border-color)] space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-muted)]">Subtotal</span>
              <span className="text-[var(--text-primary)]">{formatCurrency(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-muted)]">Tax ({invoice.taxRate}%)</span>
              <span className="text-[var(--text-primary)]">{formatCurrency(invoice.taxAmount)}</span>
            </div>
            {invoice.discount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-[var(--text-muted)]">Discount</span>
                <span className="text-red-500">-{formatCurrency(invoice.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold pt-2 border-t border-[var(--border-color)]">
              <span className="text-[var(--text-primary)]">Total</span>
              <span className="text-[var(--accent-violet)]">{formatCurrency(invoice.total)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Status */}
      <Card className={cn(
        invoice.status === 'paid' ? 'border-emerald-200 dark:border-emerald-800/30' :
        invoice.status === 'due' ? 'border-red-200 dark:border-red-800/30' :
        'border-amber-200 dark:border-amber-800/30'
      )}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={cn(
                'w-10 h-10 rounded-xl flex items-center justify-center',
                invoice.status === 'paid' ? 'bg-emerald-100 text-emerald-600' :
                invoice.status === 'due' ? 'bg-red-100 text-red-600' :
                'bg-amber-100 text-amber-600'
              )}>
                {invoice.status === 'paid' ? <CheckCircle className="h-5 w-5" /> :
                 invoice.status === 'due' ? <AlertCircle className="h-5 w-5" /> :
                 <Clock className="h-5 w-5" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {invoice.status === 'paid' ? 'Fully Paid' : remaining > 0 ? `${formatCurrency(remaining)} remaining` : 'Payment Pending'}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {invoice.payments.length} payment{invoice.payments.length !== 1 ? 's' : ''} recorded
                </p>
              </div>
            </div>
            {invoice.status !== 'paid' && (
              <Button gradient onClick={() => setShowPayment(true)} className="gap-1.5">
                <CreditCard className="h-4 w-4" /> Pay Now
              </Button>
            )}
          </div>

          {invoice.payments.length > 0 && (
            <div className="mt-3 pt-3 border-t border-[var(--border-color)] space-y-2">
              {invoice.payments.map(p => (
                <div key={p.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="capitalize text-[var(--text-secondary)]">{p.method}</span>
                    <span className="text-xs text-[var(--text-muted)]">{p.transactionId}</span>
                  </div>
                  <span className="font-medium text-[var(--text-primary)]">{formatCurrency(p.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment Dialog */}
      <Dialog open={showPayment} onClose={() => setShowPayment(false)} title="Record Cash Payment">
        <div className="space-y-4">
          <p className="text-sm text-[var(--text-muted)]">Amount due: <span className="font-semibold text-[var(--text-primary)]">{formatCurrency(remaining)}</span></p>
          <div className="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)]/50">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                <BanknoteIcon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Cash Payment</p>
                <p className="text-xs text-[var(--text-muted)]">Record an offline cash transaction</p>
              </div>
            </div>
            <Input
              type="number"
              placeholder="Enter amount received"
              className="mb-2"
              onChange={(e) => { /* handle amount input */ }}
            />
            <Input
              placeholder="Notes (optional)"
              onChange={(e) => { /* handle notes */ }}
            />
          </div>
          <Button gradient className="w-full" onClick={handlePayment}>
            Confirm Cash Payment
          </Button>
        </div>
      </Dialog>
    </div>
  )
}
