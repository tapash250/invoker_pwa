import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useInvoiceStore } from '@/store'
import { useAppStore } from '@/store'
import { useToast } from '@/hooks/use-toast'
import { db } from '@/lib/db'
import { generateInvoiceNumber, calculateInvoiceTotals, generateId, cn } from '@/lib/utils'
import { Plus, Trash2, ArrowLeft, Save, FileText } from 'lucide-react'

interface FormItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
}

export function InvoiceFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const currentUser = useAppStore(s => s.currentUser)
  const currentCompany = useAppStore(s => s.currentCompany)
  const addInvoice = useInvoiceStore(s => s.addInvoice)
  const updateInvoice = useInvoiceStore(s => s.updateInvoice)
  const invoices = useInvoiceStore(s => s.invoices)
  const loadInvoices = useInvoiceStore(s => s.loadInvoices)

  const isEdit = Boolean(id)
  const existing = isEdit ? invoices.find(i => i.id === Number(id)) : null

  const [clientName, setClientName] = useState(existing?.clientName || '')
  const [clientEmail, setClientEmail] = useState(existing?.clientEmail || '')
  const [clientPhone, setClientPhone] = useState(existing?.clientPhone || '')
  const [clientAddress, setClientAddress] = useState(existing?.clientAddress || '')
  const [items, setItems] = useState<FormItem[]>(existing?.items.map(i => ({ id: i.id, description: i.description, quantity: i.quantity, unitPrice: i.unitPrice })) || [])
  const [taxRate, setTaxRate] = useState(existing?.taxRate || 5)
  const [discount, setDiscount] = useState(existing?.discount || 0)
  const [notes, setNotes] = useState(existing?.notes || '')
  const [terms, setTerms] = useState(existing?.terms || '')
  const [template, setTemplate] = useState<'modern' | 'classic' | 'minimal'>(existing?.template || 'modern')
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadInvoices() }, [loadInvoices])

  const addItem = () => {
    setItems([...items, { id: generateId('item'), description: '', quantity: 1, unitPrice: 0 }])
  }

  const updateItem = (id: string, field: keyof FormItem, value: string | number) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item))
  }

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id))
  }

  const { subtotal, taxAmount, total } = calculateInvoiceTotals(
    items.map(i => ({ quantity: Number(i.quantity), unitPrice: Number(i.unitPrice) })),
    taxRate,
    discount
  )

  const handleSave = async (status: 'draft' | 'sent' = 'draft') => {
    if (!currentUser || !currentCompany) {
      toast.error('Please log in first')
      return
    }
    if (!clientName.trim()) {
      toast.error('Client name is required')
      return
    }
    if (items.length === 0 || items.some(i => !i.description.trim())) {
      toast.error('Please add at least one valid item')
      return
    }

    setSaving(true)
    try {
      const invoiceData = {
        invoiceNumber: existing?.invoiceNumber || generateInvoiceNumber(currentCompany.id!),
        companyId: currentCompany.id!,
        branchId: currentUser.branchId,
        clientName: clientName.trim(),
        clientEmail: clientEmail.trim() || undefined,
        clientPhone: clientPhone.trim() || undefined,
        clientAddress: clientAddress.trim() || undefined,
        items: items.map(i => ({
          id: i.id,
          description: i.description,
          quantity: Number(i.quantity),
          unitPrice: Number(i.unitPrice),
          total: Number(i.quantity) * Number(i.unitPrice)
        })),
        subtotal,
        taxRate,
        taxAmount,
        discount,
        total,
        status,
        payments: existing?.payments || [],
        notes: notes.trim() || undefined,
        terms: terms.trim() || undefined,
        template,
        createdBy: currentUser.id!,
        createdAt: existing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        syncStatus: 'pending' as const
      }

      if (isEdit && existing) {
        await updateInvoice(existing.id!, invoiceData)
        toast.success('Invoice updated successfully')
      } else {
        const newId = await addInvoice(invoiceData)
        toast.success('Invoice created successfully')
        navigate(`/invoices/${newId}`)
        return
      }
      navigate('/invoices')
    } catch (err) {
      toast.error('Failed to save invoice')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/invoices')} className="p-2 rounded-xl hover:bg-[var(--bg-elevated)] transition-colors">
          <ArrowLeft className="h-5 w-5 text-[var(--text-secondary)]" />
        </button>
        <h1 className="text-xl font-bold text-[var(--text-primary)]">{isEdit ? 'Edit Invoice' : 'New Invoice'}</h1>
      </div>

      {/* Client Info */}
      <Card>
        <CardHeader><CardTitle className="text-base">Client Information</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Input placeholder="Client / Company Name *" value={clientName} onChange={e => setClientName(e.target.value)} />
          <Input placeholder="Email address" type="email" value={clientEmail} onChange={e => setClientEmail(e.target.value)} />
          <Input placeholder="Phone number" type="tel" value={clientPhone} onChange={e => setClientPhone(e.target.value)} />
          <Input placeholder="Address" value={clientAddress} onChange={e => setClientAddress(e.target.value)} />
        </CardContent>
      </Card>

      {/* Items */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Items</CardTitle>
          <Button size="sm" variant="outline" onClick={addItem} className="gap-1">
            <Plus className="h-4 w-4" /> Add Item
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {items.length === 0 && (
            <div className="text-center py-6 text-[var(--text-muted)]">
              <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No items added yet</p>
            </div>
          )}
          {items.map((item, index) => (
            <div key={item.id} className="flex gap-2 items-start">
              <div className="flex-1 space-y-2">
                <Input
                  placeholder="Item description"
                  value={item.description}
                  onChange={e => updateItem(item.id, 'description', e.target.value)}
                />
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="Qty"
                    value={item.quantity || ''}
                    onChange={e => updateItem(item.id, 'quantity', Number(e.target.value))}
                    className="w-20"
                    min="1"
                  />
                  <Input
                    type="number"
                    placeholder="Unit price"
                    value={item.unitPrice || ''}
                    onChange={e => updateItem(item.id, 'unitPrice', Number(e.target.value))}
                    className="flex-1"
                    min="0"
                  />
                  <div className="flex items-center px-3 rounded-xl bg-[var(--bg-elevated)] text-sm font-medium text-[var(--text-primary)] min-w-[80px]">
                    {(item.quantity * item.unitPrice).toLocaleString()}
                  </div>
                </div>
              </div>
              <button
                onClick={() => removeItem(item.id)}
                className="p-2 rounded-xl hover:bg-red-50 text-red-400 transition-colors mt-1"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Settings */}
      <Card>
        <CardHeader><CardTitle className="text-base">Invoice Settings</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--text-muted)] mb-1 block">Tax Rate (%)</label>
              <Input type="number" value={taxRate} onChange={e => setTaxRate(Number(e.target.value))} min="0" max="100" />
            </div>
            <div>
              <label className="text-xs text-[var(--text-muted)] mb-1 block">Discount</label>
              <Input type="number" value={discount} onChange={e => setDiscount(Number(e.target.value))} min="0" />
            </div>
          </div>
          <div>
            <label className="text-xs text-[var(--text-muted)] mb-1 block">Template</label>
            <Select value={template} onChange={e => setTemplate(e.target.value as any)}>
              <option value="modern">Modern</option>
              <option value="classic">Classic</option>
              <option value="minimal">Minimal</option>
            </Select>
          </div>
          <Input placeholder="Notes (optional)" value={notes} onChange={e => setNotes(e.target.value)} />
          <Input placeholder="Terms & Conditions (optional)" value={terms} onChange={e => setTerms(e.target.value)} />
        </CardContent>
      </Card>

      {/* Summary */}
      <Card className="bg-gradient-to-r from-violet-500/5 to-pink-500/5">
        <CardContent className="p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-[var(--text-muted)]">Subtotal</span>
            <span className="text-[var(--text-primary)]">{subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[var(--text-muted)]">Tax ({taxRate}%)</span>
            <span className="text-[var(--text-primary)]">{taxAmount.toLocaleString()}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-muted)]">Discount</span>
              <span className="text-red-500">-{discount.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between text-xl font-bold pt-2 border-t border-[var(--border-color)]">
            <span className="text-[var(--text-primary)]">Total</span>
            <span className="text-[var(--accent-violet)]">{total.toLocaleString()}</span>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button variant="secondary" className="flex-1 gap-2" onClick={() => handleSave('draft')} loading={saving}>
          <Save className="h-4 w-4" /> Save Draft
        </Button>
        <Button gradient className="flex-1 gap-2" onClick={() => handleSave('sent')} loading={saving}>
          <FileText className="h-4 w-4" /> Send Invoice
        </Button>
      </div>
    </div>
  )
}
