import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCertificateStore } from '@/store'
import { useToast } from '@/hooks/use-toast'
import { db } from '@/lib/db'
import { generateCertificatePDF, downloadBlob } from '@/lib/pdf-engine'
import { formatDate, cn } from '@/lib/utils'
import { ArrowLeft, Download, Printer, Share2, Edit, Trash2, Award, User, Calendar, Stethoscope, QrCode } from 'lucide-react'

export function CertificateDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const certificates = useCertificateStore(s => s.certificates)
  const loadCertificates = useCertificateStore(s => s.loadCertificates)
  const deleteCertificate = useCertificateStore(s => s.deleteCertificate)
  const [generating, setGenerating] = useState(false)

  const certificate = certificates.find(c => c.id === Number(id))

  useEffect(() => { loadCertificates() }, [loadCertificates])

  if (!certificate) {
    return (
      <div className="text-center py-12">
        <Award className="h-12 w-12 text-[var(--text-muted)] mx-auto mb-3" />
        <p className="text-[var(--text-muted)]">Certificate not found</p>
        <Button className="mt-4" onClick={() => navigate('/certificates')}>Back to Certificates</Button>
      </div>
    )
  }

  const handleDownloadPDF = async () => {
    setGenerating(true)
    try {
      const company = await db.companies.get(certificate.companyId)
      if (!company) throw new Error('Company not found')
      const blob = await generateCertificatePDF(certificate, company)
      downloadBlob(blob, `${certificate.certificateNumber}.pdf`)
      toast.success('Certificate PDF downloaded')
    } catch (err) {
      toast.error('Failed to generate PDF')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/certificates')} className="p-2 rounded-xl hover:bg-[var(--bg-elevated)] transition-colors">
          <ArrowLeft className="h-5 w-5 text-[var(--text-secondary)]" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-[var(--text-primary)]">{certificate.certificateNumber}</h1>
          <p className="text-xs text-[var(--text-muted)]">{formatDate(certificate.createdAt)}</p>
        </div>
        <Badge status={certificate.status} />
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        <Button size="sm" variant="secondary" className="gap-1.5 whitespace-nowrap" onClick={handleDownloadPDF} loading={generating}>
          <Download className="h-4 w-4" /> PDF
        </Button>
        <Button size="sm" variant="secondary" className="gap-1.5 whitespace-nowrap">
          <Printer className="h-4 w-4" /> Print
        </Button>
        <Button size="sm" variant="secondary" className="gap-1.5 whitespace-nowrap">
          <Share2 className="h-4 w-4" /> Share
        </Button>
        <Button size="sm" variant="secondary" className="gap-1.5 whitespace-nowrap" onClick={() => navigate(`/certificates/${id}/edit`)}>
          <Edit className="h-4 w-4" /> Edit
        </Button>
        <Button size="sm" variant="danger" className="gap-1.5 whitespace-nowrap" onClick={() => { deleteCertificate(certificate.id!); navigate('/certificates') }}>
          <Trash2 className="h-4 w-4" /> Delete
        </Button>
      </div>

      {/* Certificate Preview Card */}
      <Card className={cn(
        'overflow-hidden',
        certificate.template === 'ornate' && 'border-2 border-amber-300 dark:border-amber-700',
        certificate.template === 'modern' && 'border-2 border-violet-300 dark:border-violet-700',
        certificate.template === 'minimal' && 'border border-[var(--border-color)]'
      )}>
        <CardContent className="p-6 text-center">
          {/* Header */}
          <div className="mb-6">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">MedFlow Health Systems</h2>
            <p className="text-xs text-[var(--text-muted)]">123 Healthcare Ave, Dhaka 1205</p>
          </div>

          {/* Title */}
          <div className="mb-6">
            <h1 className={cn(
              'text-2xl font-bold',
              certificate.template === 'ornate' ? 'text-amber-600' :
              certificate.template === 'modern' ? 'text-violet-600' :
              'text-[var(--text-primary)]'
            )}>
              {certificate.type === 'medical' ? 'MEDICAL CERTIFICATE' :
               certificate.type === 'experience' ? 'EXPERIENCE CERTIFICATE' :
               certificate.type === 'completion' ? 'CERTIFICATE OF COMPLETION' :
               'CERTIFICATE'}
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">{certificate.certificateNumber}</p>
          </div>

          {/* Recipient */}
          <div className="mb-6">
            <p className="text-sm text-[var(--text-muted)]">This is to certify that</p>
            <p className="text-xl font-bold text-[var(--accent-violet)] mt-2">{certificate.recipientName}</p>
            {certificate.recipientDetails && (
              <p className="text-xs text-[var(--text-muted)] mt-1">{certificate.recipientDetails}</p>
            )}
          </div>

          {/* Body */}
          <div className="max-w-md mx-auto mb-6">
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{certificate.bodyText}</p>
          </div>

          {/* Date */}
          <div className="mb-6">
            <p className="text-xs text-[var(--text-muted)]">Issued on {formatDate(certificate.issuedDate)}</p>
            {certificate.expiryDate && (
              <p className="text-xs text-[var(--text-muted)]">Valid until {formatDate(certificate.expiryDate)}</p>
            )}
          </div>

          {/* Doctor / Authority */}
          {certificate.doctorName && (
            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="text-center">
                <div className="w-24 h-px bg-[var(--border-color)] mx-auto mb-2" />
                <p className="text-sm font-semibold text-[var(--text-primary)]">{certificate.doctorName}</p>
                <p className="text-xs text-[var(--text-muted)]">{certificate.doctorTitle}</p>
                <p className="text-xs text-[var(--text-muted)]">License: {certificate.doctorLicense}</p>
              </div>
            </div>
          )}

          {/* QR */}
          <div className="mt-6 flex justify-center">
            <div className="w-20 h-20 rounded-xl bg-[var(--bg-elevated)] flex items-center justify-center">
              <QrCode className="h-10 w-10 text-[var(--text-muted)]" />
            </div>
          </div>
          <p className="text-[10px] text-[var(--text-muted)] mt-2">Scan to verify authenticity</p>
        </CardContent>
      </Card>

      {/* Details */}
      <Card>
        <CardHeader><CardTitle className="text-base">Certificate Details</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3">
            <User className="h-4 w-4 text-[var(--text-muted)]" />
            <div>
              <p className="text-xs text-[var(--text-muted)]">Recipient</p>
              <p className="text-sm font-medium text-[var(--text-primary)]">{certificate.recipientName}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Award className="h-4 w-4 text-[var(--text-muted)]" />
            <div>
              <p className="text-xs text-[var(--text-muted)]">Type</p>
              <p className="text-sm font-medium text-[var(--text-primary)] capitalize">{certificate.type}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Calendar className="h-4 w-4 text-[var(--text-muted)]" />
            <div>
              <p className="text-xs text-[var(--text-muted)]">Issued Date</p>
              <p className="text-sm font-medium text-[var(--text-primary)]">{formatDate(certificate.issuedDate)}</p>
            </div>
          </div>
          {certificate.doctorName && (
            <div className="flex items-center gap-3">
              <Stethoscope className="h-4 w-4 text-[var(--text-muted)]" />
              <div>
                <p className="text-xs text-[var(--text-muted)]">Issued By</p>
                <p className="text-sm font-medium text-[var(--text-primary)]">{certificate.doctorName}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
