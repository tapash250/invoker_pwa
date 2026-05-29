import { Routes, Route } from 'react-router-dom'
import { AppShell } from '@/components/layout/app-shell'
import { DashboardPage } from '@/pages/dashboard'
import { InvoiceListPage } from '@/pages/invoice-list'
import { InvoiceDetailPage } from '@/pages/invoice-detail'
import { InvoiceFormPage } from '@/pages/invoice-form'
import { CertificateListPage } from '@/pages/certificate-list'
import { CertificateDetailPage } from '@/pages/certificate-detail'
import { CertificateFormPage } from '@/pages/certificate-form'
import { ReportListPage } from '@/pages/report-list'
import { ReportDetailPage } from '@/pages/report-detail'
import { ReportFormPage } from '@/pages/report-form'
import { SettingsPage } from '@/pages/settings'
import { CompanyPage } from '@/pages/company'
import { UsersPage } from '@/pages/users'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/invoices" element={<InvoiceListPage />} />
        <Route path="/invoices/new" element={<InvoiceFormPage />} />
        <Route path="/invoices/:id" element={<InvoiceDetailPage />} />
        <Route path="/invoices/:id/edit" element={<InvoiceFormPage />} />
        <Route path="/certificates" element={<CertificateListPage />} />
        <Route path="/certificates/new" element={<CertificateFormPage />} />
        <Route path="/certificates/:id" element={<CertificateDetailPage />} />
        <Route path="/certificates/:id/edit" element={<CertificateFormPage />} />
        <Route path="/reports" element={<ReportListPage />} />
        <Route path="/reports/new" element={<ReportFormPage />} />
        <Route path="/reports/:id" element={<ReportDetailPage />} />
        <Route path="/reports/:id/edit" element={<ReportFormPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/company" element={<CompanyPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/menu" element={<DashboardPage />} />
      </Route>
    </Routes>
  )
}
