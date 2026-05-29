import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { db } from '@/lib/db'
import type { Invoice, Certificate, Report, Company, User, ActivityLog } from '@/lib/db'

interface AppState {
  theme: 'light' | 'dark'
  toggleTheme: () => void
  sidebarOpen: boolean
  toggleSidebar: () => void
  notifications: Notification[]
  addNotification: (n: Notification) => void
  dismissNotification: (id: string) => void
  syncStatus: 'online' | 'offline' | 'syncing'
  setSyncStatus: (s: 'online' | 'offline' | 'syncing') => void
  currentUser: User | null
  currentCompany: Company | null
  setCurrentUser: (u: User | null) => void
  setCurrentCompany: (c: Company | null) => void
}

interface Notification {
  id: string
  title: string
  message: string
  type: 'success' | 'error' | 'warning' | 'info'
  timestamp: string
  read: boolean
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      toggleTheme: () => {
        const next = get().theme === 'light' ? 'dark' : 'light'
        document.documentElement.setAttribute('data-theme', next)
        document.documentElement.classList.add('theme-transitioning')
        setTimeout(() => document.documentElement.classList.remove('theme-transitioning'), 300)
        set({ theme: next })
      },
      sidebarOpen: false,
      toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),
      notifications: [],
      addNotification: (n) => set(s => ({ notifications: [n, ...s.notifications].slice(0, 50) })),
      dismissNotification: (id) => set(s => ({ notifications: s.notifications.filter(n => n.id !== id) })),
      syncStatus: 'online',
      setSyncStatus: (status) => set({ syncStatus: status }),
      currentUser: null,
      currentCompany: null,
      setCurrentUser: (u) => set({ currentUser: u }),
      setCurrentCompany: (c) => set({ currentCompany: c })
    }),
    { name: 'invoker-store' }
  )
)

interface InvoiceStore {
  invoices: Invoice[]
  loading: boolean
  loadInvoices: () => Promise<void>
  addInvoice: (i: Omit<Invoice, 'id'>) => Promise<number>
  updateInvoice: (id: number, data: Partial<Invoice>) => Promise<void>
  deleteInvoice: (id: number) => Promise<void>
  getInvoiceById: (id: number) => Invoice | undefined
}

export const useInvoiceStore = create<InvoiceStore>((set, get) => ({
  invoices: [],
  loading: false,
  loadInvoices: async () => {
    set({ loading: true })
    const data = await db.invoices.toArray()
    set({ invoices: data.reverse(), loading: false })
  },
  addInvoice: async (invoice) => {
    const id = await db.invoices.add(invoice as Invoice)
    await db.activityLogs.add({
      userId: invoice.createdBy,
      companyId: invoice.companyId,
      action: 'invoice_created',
      entityType: 'invoice',
      entityId: id as number,
      metadata: { total: invoice.total },
      createdAt: new Date().toISOString()
    })
    await get().loadInvoices()
    return id as number
  },
  updateInvoice: async (id, data) => {
    await db.invoices.update(id, { ...data, updatedAt: new Date().toISOString() })
    await get().loadInvoices()
  },
  deleteInvoice: async (id) => {
    await db.invoices.delete(id)
    await get().loadInvoices()
  },
  getInvoiceById: (id) => get().invoices.find(i => i.id === id)
}))

interface CertificateStore {
  certificates: Certificate[]
  loading: boolean
  loadCertificates: () => Promise<void>
  addCertificate: (c: Omit<Certificate, 'id'>) => Promise<number>
  updateCertificate: (id: number, data: Partial<Certificate>) => Promise<void>
  deleteCertificate: (id: number) => Promise<void>
}

export const useCertificateStore = create<CertificateStore>((set, get) => ({
  certificates: [],
  loading: false,
  loadCertificates: async () => {
    set({ loading: true })
    const data = await db.certificates.toArray()
    set({ certificates: data.reverse(), loading: false })
  },
  addCertificate: async (cert) => {
    const id = await db.certificates.add(cert as Certificate)
    await db.activityLogs.add({
      userId: cert.createdBy,
      companyId: cert.companyId,
      action: 'certificate_created',
      entityType: 'certificate',
      entityId: id as number,
      metadata: { recipient: cert.recipientName },
      createdAt: new Date().toISOString()
    })
    await get().loadCertificates()
    return id as number
  },
  updateCertificate: async (id, data) => {
    await db.certificates.update(id, { ...data, updatedAt: new Date().toISOString() })
    await get().loadCertificates()
  },
  deleteCertificate: async (id) => {
    await db.certificates.delete(id)
    await get().loadCertificates()
  }
}))

interface ReportStore {
  reports: Report[]
  loading: boolean
  loadReports: () => Promise<void>
  addReport: (r: Omit<Report, 'id'>) => Promise<number>
  updateReport: (id: number, data: Partial<Report>) => Promise<void>
  deleteReport: (id: number) => Promise<void>
}

export const useReportStore = create<ReportStore>((set, get) => ({
  reports: [],
  loading: false,
  loadReports: async () => {
    set({ loading: true })
    const data = await db.reports.toArray()
    set({ reports: data.reverse(), loading: false })
  },
  addReport: async (report) => {
    const id = await db.reports.add(report as Report)
    await db.activityLogs.add({
      userId: report.createdBy,
      companyId: report.companyId,
      action: 'report_generated',
      entityType: 'report',
      entityId: id as number,
      metadata: { title: report.title },
      createdAt: new Date().toISOString()
    })
    await get().loadReports()
    return id as number
  },
  updateReport: async (id, data) => {
    await db.reports.update(id, { ...data, updatedAt: new Date().toISOString() })
    await get().loadReports()
  },
  deleteReport: async (id) => {
    await db.reports.delete(id)
    await get().loadReports()
  }
}))

interface ActivityStore {
  logs: ActivityLog[]
  loading: boolean
  loadLogs: (companyId: number) => Promise<void>
}

export const useActivityStore = create<ActivityStore>((set) => ({
  logs: [],
  loading: false,
  loadLogs: async (companyId) => {
    set({ loading: true })
    const data = await db.activityLogs
      .where('companyId').equals(companyId)
      .reverse()
      .limit(50)
      .toArray()
    set({ logs: data, loading: false })
  }
}))
