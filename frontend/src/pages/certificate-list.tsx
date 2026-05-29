import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useCertificateStore } from '@/store'
import { formatDate, cn } from '@/lib/utils'
import { Plus, Search, Award, Download, Eye, Trash2 } from 'lucide-react'

export function CertificateListPage() {
  const navigate = useNavigate()
  const certificates = useCertificateStore(s => s.certificates)
  const loadCertificates = useCertificateStore(s => s.loadCertificates)
  const deleteCertificate = useCertificateStore(s => s.deleteCertificate)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')

  useEffect(() => { loadCertificates() }, [loadCertificates])

  const filtered = certificates.filter(c => {
    const matchesSearch = c.recipientName.toLowerCase().includes(search.toLowerCase()) ||
                         c.certificateNumber.toLowerCase().includes(search.toLowerCase())
    const matchesType = typeFilter === 'all' || c.type === typeFilter
    return matchesSearch && matchesType
  })

  const typeOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'medical', label: 'Medical' },
    { value: 'experience', label: 'Experience' },
    { value: 'completion', label: 'Completion' },
    { value: 'custom', label: 'Custom' },
  ]

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Certificates</h1>
        <Button onClick={() => navigate('/certificates/new')} gradient className="gap-2">
          <Plus className="h-4 w-4" /> New
        </Button>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
          <Input placeholder="Search certificates..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="w-36">
          {typeOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
      </div>

      <div className="space-y-3">
        {filtered.map(cert => (
          <Card key={cert.id} className="hover:shadow-md transition-all cursor-pointer active:scale-[0.99]" onClick={() => navigate(`/certificates/${cert.id}`)}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-[var(--accent-pink)]" />
                    <span className="text-sm font-semibold text-[var(--text-primary)]">{cert.certificateNumber}</span>
                    <Badge status={cert.status} />
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] mt-1">{cert.recipientName}</p>
                  <p className="text-xs text-[var(--text-muted)]">{formatDate(cert.issuedDate)} • {cert.type}</p>
                </div>
                <div className="flex gap-1 ml-3">
                  <button onClick={e => { e.stopPropagation(); navigate(`/certificates/${cert.id}`) }} className="p-1.5 rounded-lg hover:bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                    <Eye className="h-4 w-4" />
                  </button>
                  <button onClick={e => { e.stopPropagation(); deleteCertificate(cert.id!) }} className="p-1.5 rounded-lg hover:bg-red-50 text-red-400">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <Award className="h-12 w-12 text-[var(--text-muted)] mx-auto mb-3 opacity-50" />
            <p className="text-[var(--text-muted)]">No certificates found</p>
            <Button variant="outline" className="mt-4" onClick={() => navigate('/certificates/new')}>
              Create your first certificate
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
