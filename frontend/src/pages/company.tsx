import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAppStore } from '@/store'
import { useToast } from '@/hooks/use-toast'
import { db } from '@/lib/db'
import { cn } from '@/lib/utils'
import { Building2, Mail, Phone, MapPin, Receipt, Save } from 'lucide-react'

export function CompanyPage() {
  const currentCompany = useAppStore(s => s.currentCompany)
  const setCurrentCompany = useAppStore(s => s.setCurrentCompany)
  const toast = useToast()
  const [saving, setSaving] = useState(false)

  const [name, setName] = useState(currentCompany?.name || '')
  const [address, setAddress] = useState(currentCompany?.address || '')
  const [phone, setPhone] = useState(currentCompany?.phone || '')
  const [email, setEmail] = useState(currentCompany?.email || '')
  const [taxId, setTaxId] = useState(currentCompany?.taxId || '')
  const [currency, setCurrency] = useState(currentCompany?.currency || 'BDT')

  const handleSave = async () => {
    if (!currentCompany?.id) return
    setSaving(true)
    try {
      await db.companies.update(currentCompany.id, {
        name: name.trim(),
        address: address.trim() || undefined,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        taxId: taxId.trim() || undefined,
        currency: currency.trim(),
        updatedAt: new Date().toISOString()
      })
      const updated = await db.companies.get(currentCompany.id)
      if (updated) setCurrentCompany(updated)
      toast.success('Company details updated')
    } catch (err) {
      toast.error('Failed to update')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4 pb-4">
      <h1 className="text-2xl font-bold text-[var(--text-primary)]">Company</h1>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-r from-violet-500 to-pink-500 flex items-center justify-center">
              <Building2 className="h-7 w-7 text-white" />
            </div>
            <div>
              <CardTitle className="text-base">{currentCompany?.name || 'Your Company'}</CardTitle>
              <p className="text-xs text-[var(--text-muted)]">Manage your business profile</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input placeholder="Company Name" value={name} onChange={e => setName(e.target.value)} />
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
            <Input placeholder="Address" value={address} onChange={e => setAddress(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
            <Input placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
            <Input placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
            <Input placeholder="Tax ID / VAT Number" value={taxId} onChange={e => setTaxId(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-[var(--text-muted)] mb-1 block">Currency</label>
            <select
              value={currency}
              onChange={e => setCurrency(e.target.value)}
              className="w-full h-11 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 text-sm text-[var(--text-primary)]"
            >
              <option value="BDT">BDT (৳) - Bangladeshi Taka</option>
              <option value="USD">USD ($) - US Dollar</option>
              <option value="EUR">EUR (€) - Euro</option>
              <option value="GBP">GBP (£) - British Pound</option>
              <option value="INR">INR (₹) - Indian Rupee</option>
            </select>
          </div>
          <Button gradient className="w-full gap-2 mt-2" onClick={handleSave} loading={saving}>
            <Save className="h-4 w-4" /> Save Changes
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
