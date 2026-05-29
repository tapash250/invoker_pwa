import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useCertificateStore } from '@/store'
import { useAppStore } from '@/store'
import { useToast } from '@/hooks/use-toast'
import { generateCertificateNumber, cn } from '@/lib/utils'
import { ArrowLeft, Save, Award, FileText } from 'lucide-react'

export function CertificateFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const currentUser = useAppStore(s => s.currentUser)
  const currentCompany = useAppStore(s => s.currentCompany)
  const addCertificate = useCertificateStore(s => s.addCertificate)
  const updateCertificate = useCertificateStore(s => s.updateCertificate)
  const certificates = useCertificateStore(s => s.certificates)
  const loadCertificates = useCertificateStore(s => s.loadCertificates)

  const isEdit = Boolean(id)
  const existing = isEdit ? certificates.find(c => c.id === Number(id)) : null

  const [recipientName, setRecipientName] = useState(existing?.recipientName || '')
  const [recipientDetails, setRecipientDetails] = useState(existing?.recipientDetails || '')
  const [type, setType] = useState<'medical' | 'experience' | 'completion' | 'custom'>(existing?.type || 'medical')
  const [template, setTemplate] = useState<'ornate' | 'modern' | 'minimal'>(existing?.template || 'ornate')
  const [bodyText, setBodyText] = useState(existing?.bodyText || '')
  const [issuedDate, setIssuedDate] = useState(existing?.issuedDate ? existing.issuedDate.slice(0, 10) : new Date().toISOString().slice(0, 10))
  const [expiryDate, setExpiryDate] = useState(existing?.expiryDate ? existing.expiryDate.slice(0, 10) : '')
  const [doctorName, setDoctorName] = useState(existing?.doctorName || '')
  const [doctorTitle, setDoctorTitle] = useState(existing?.doctorTitle || '')
  const [doctorLicense, setDoctorLicense] = useState(existing?.doctorLicense || '')
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadCertificates() }, [loadCertificates])

  const handleSave = async (status: 'draft' | 'issued' = 'draft') => {
    if (!currentUser || !currentCompany) {
      toast.error('Please log in first')
      return
    }
    if (!recipientName.trim() || !bodyText.trim()) {
      toast.error('Recipient name and certificate text are required')
      return
    }

    setSaving(true)
    try {
      const certData = {
        certificateNumber: existing?.certificateNumber || generateCertificateNumber(currentCompany.id!),
        companyId: currentCompany.id!,
        branchId: currentUser.branchId,
        recipientName: recipientName.trim(),
        recipientDetails: recipientDetails.trim() || undefined,
        type,
        template,
        bodyText: bodyText.trim(),
        issuedDate: new Date(issuedDate).toISOString(),
        expiryDate: expiryDate ? new Date(expiryDate).toISOString() : undefined,
        doctorName: doctorName.trim() || undefined,
        doctorTitle: doctorTitle.trim() || undefined,
        doctorLicense: doctorLicense.trim() || undefined,
        status,
        createdBy: currentUser.id!,
        createdAt: existing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        syncStatus: 'pending' as const
      }

      if (isEdit && existing) {
        await updateCertificate(existing.id!, certData)
        toast.success('Certificate updated')
      } else {
        const newId = await addCertificate(certData)
        toast.success('Certificate created')
        navigate(`/certificates/${newId}`)
        return
      }
      navigate('/certificates')
    } catch (err) {
      toast.error('Failed to save certificate')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/certificates')} className="p-2 rounded-xl hover:bg-[var(--bg-elevated)] transition-colors">
          <ArrowLeft className="h-5 w-5 text-[var(--text-secondary)]" />
        </button>
        <h1 className="text-xl font-bold text-[var(--text-primary)]">{isEdit ? 'Edit Certificate' : 'New Certificate'}</h1>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Recipient Information</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Input placeholder="Full Name *" value={recipientName} onChange={e => setRecipientName(e.target.value)} />
          <Input placeholder="Details (age, ID, etc.)" value={recipientDetails} onChange={e => setRecipientDetails(e.target.value)} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Certificate Content</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--text-muted)] mb-1 block">Type</label>
              <Select value={type} onChange={e => setType(e.target.value as any)}>
                <option value="medical">Medical</option>
                <option value="experience">Experience</option>
                <option value="completion">Completion</option>
                <option value="custom">Custom</option>
              </Select>
            </div>
            <div>
              <label className="text-xs text-[var(--text-muted)] mb-1 block">Template</label>
              <Select value={template} onChange={e => setTemplate(e.target.value as any)}>
                <option value="ornate">Ornate (Gold Border)</option>
                <option value="modern">Modern (Clean)</option>
                <option value="minimal">Minimal</option>
              </Select>
            </div>
          </div>
          <textarea
            placeholder="Certificate body text *"
            value={bodyText}
            onChange={e => setBodyText(e.target.value)}
            rows={5}
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-violet)]/30 resize-none"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Dates & Authority</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--text-muted)] mb-1 block">Issue Date *</label>
              <Input type="date" value={issuedDate} onChange={e => setIssuedDate(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-[var(--text-muted)] mb-1 block">Expiry Date</label>
              <Input type="date" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} />
            </div>
          </div>
          <Input placeholder="Issuing Authority / Doctor Name" value={doctorName} onChange={e => setDoctorName(e.target.value)} />
          <Input placeholder="Title (e.g. Chief Medical Officer)" value={doctorTitle} onChange={e => setDoctorTitle(e.target.value)} />
          <Input placeholder="License Number" value={doctorLicense} onChange={e => setDoctorLicense(e.target.value)} />
        </CardContent>
      </Card>

      <div className="flex gap-3 pt-2">
        <Button variant="secondary" className="flex-1 gap-2" onClick={() => handleSave('draft')} loading={saving}>
          <Save className="h-4 w-4" /> Save Draft
        </Button>
        <Button gradient className="flex-1 gap-2" onClick={() => handleSave('issued')} loading={saving}>
          <Award className="h-4 w-4" /> Issue Certificate
        </Button>
      </div>
    </div>
  )
}
