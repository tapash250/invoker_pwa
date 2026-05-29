import Dexie, { Table } from 'dexie'

export interface Company {
  id?: number
  name: string
  logo?: string
  address?: string
  phone?: string
  email?: string
  taxId?: string
  currency?: string
  theme?: 'light' | 'dark'
  createdAt: string
  updatedAt: string
}

export interface Branch {
  id?: number
  companyId: number
  name: string
  address?: string
  phone?: string
  isDefault: boolean
}

export interface User {
  id?: number
  email: string
  name: string
  role: 'super_admin' | 'admin' | 'manager' | 'staff'
  companyId: number
  branchId?: number
  avatar?: string
  permissions: string[]
  createdAt: string
}

export interface InvoiceItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
  total: number
}

export interface PaymentRecord {
  id: string
  amount: number
  method: 'cash'
  transactionId?: string
  paidAt: string
  notes?: string
}

export interface Invoice {
  id?: number
  invoiceNumber: string
  companyId: number
  branchId?: number
  clientName: string
  clientEmail?: string
  clientPhone?: string
  clientAddress?: string
  items: InvoiceItem[]
  subtotal: number
  taxRate: number
  taxAmount: number
  discount: number
  total: number
  status: 'draft' | 'sent' | 'paid' | 'due' | 'pending' | 'overdue' | 'cancelled'
  paymentMethod?: 'cash'
  payments: PaymentRecord[]
  notes?: string
  terms?: string
  template: 'modern' | 'classic' | 'minimal'
  qrCode?: string
  createdBy: number
  createdAt: string
  updatedAt: string
  syncedAt?: string
  syncStatus: 'synced' | 'pending' | 'conflict'
}

export interface Certificate {
  id?: number
  certificateNumber: string
  companyId: number
  branchId?: number
  recipientName: string
  recipientDetails?: string
  type: 'medical' | 'experience' | 'completion' | 'custom'
  template: 'ornate' | 'modern' | 'minimal'
  bodyText: string
  issuedDate: string
  expiryDate?: string
  doctorName?: string
  doctorTitle?: string
  doctorLicense?: string
  signatureImage?: string
  borderImage?: string
  status: 'draft' | 'issued' | 'revoked'
  createdBy: number
  createdAt: string
  updatedAt: string
  syncedAt?: string
  syncStatus: 'synced' | 'pending' | 'conflict'
}

export interface ReportSection {
  id: string
  heading: string
  content: string
  type: 'text' | 'table' | 'chart' | 'image'
  data?: Record<string, unknown>
}

export interface Report {
  id?: number
  reportNumber: string
  companyId: number
  branchId?: number
  title: string
  category: string
  periodStart?: string
  periodEnd?: string
  summary: string
  sections: ReportSection[]
  metrics: Record<string, number>
  template: 'executive' | 'detailed' | 'compact'
  status: 'draft' | 'generated' | 'archived'
  createdBy: number
  createdAt: string
  updatedAt: string
  syncedAt?: string
  syncStatus: 'synced' | 'pending' | 'conflict'
}

export interface ActivityLog {
  id?: number
  userId: number
  companyId: number
  action: string
  entityType: 'invoice' | 'certificate' | 'report' | 'payment' | 'user'
  entityId: number
  metadata?: Record<string, unknown>
  createdAt: string
}

export interface OfflineQueue {
  id?: number
  action: 'create' | 'update' | 'delete'
  entityType: string
  payload: string
  retries: number
  createdAt: string
}

class InvokerDB extends Dexie {
  companies!: Table<Company>
  branches!: Table<Branch>
  users!: Table<User>
  invoices!: Table<Invoice>
  certificates!: Table<Certificate>
  reports!: Table<Report>
  activityLogs!: Table<ActivityLog>
  offlineQueue!: Table<OfflineQueue>

  constructor() {
    super('InvokerDB')
    this.version(1).stores({
      companies: '++id, name',
      branches: '++id, companyId, [companyId+isDefault]',
      users: '++id, email, companyId, [companyId+role]',
      invoices: '++id, invoiceNumber, companyId, branchId, status, clientName, createdAt, [companyId+status], [syncStatus+createdAt]',
      certificates: '++id, certificateNumber, companyId, branchId, type, status, [companyId+status], [syncStatus+createdAt]',
      reports: '++id, reportNumber, companyId, branchId, category, status, [companyId+status], [syncStatus+createdAt]',
      activityLogs: '++id, companyId, entityType, createdAt, [companyId+createdAt]',
      offlineQueue: '++id, entityType, createdAt'
    })
  }
}

export const db = new InvokerDB()

export async function initDB() {
  await db.open()
  const count = await db.companies.count()
  if (count === 0) {
    await seedDemoData()
  }
}

async function seedDemoData() {
  const now = new Date().toISOString()
  const companyId = await db.companies.add({
    name: 'MedFlow Health Systems',
    logo: '/assets/company-logo.jpg',
    address: '123 Healthcare Ave, Dhaka 1205',
    phone: '+880 1234-567890',
    email: 'admin@medflow.health',
    taxId: 'BD-VAT-987654321',
    currency: 'BDT',
    theme: 'light',
    createdAt: now,
    updatedAt: now
  })

  await db.branches.add({
    companyId: companyId as number,
    name: 'Main Hospital',
    address: '123 Healthcare Ave',
    phone: '+880 1234-567890',
    isDefault: true
  })

  const userId = await db.users.add({
    email: 'sarah@medflow.health',
    name: 'Dr. Sarah Rahman',
    role: 'admin',
    companyId: companyId as number,
    branchId: 1,
    avatar: '/assets/user-avatar.jpg',
    permissions: ['invoices:*', 'certificates:*', 'reports:*', 'payments:*', 'settings:*'],
    createdAt: now
  })

  await db.invoices.bulkAdd([
    {
      invoiceNumber: 'INV-2026-001245',
      companyId: companyId as number,
      branchId: 1,
      clientName: 'City General Hospital',
      clientEmail: 'billing@citygeneral.org',
      items: [
        { id: '1', description: 'MRI Scan - Full Body', quantity: 1, unitPrice: 15000, total: 15000 },
        { id: '2', description: 'Consultation - Cardiology', quantity: 2, unitPrice: 2500, total: 5000 }
      ],
      subtotal: 20000, taxRate: 5, taxAmount: 1000, discount: 0, total: 21000,
      status: 'paid', paymentMethod: 'bkash',
      payments: [{ id: 'p1', amount: 21000, method: 'bkash', transactionId: 'BK9X7A2P', paidAt: now, notes: 'Paid via bKash' }],
      template: 'modern', createdBy: userId as number, createdAt: now, updatedAt: now, syncStatus: 'synced'
    },
    {
      invoiceNumber: 'INV-2026-001246',
      companyId: companyId as number,
      branchId: 1,
      clientName: 'Prime Diagnostic Center',
      clientEmail: 'accounts@primeDiag.com',
      items: [
        { id: '1', description: 'CT Scan - Brain', quantity: 1, unitPrice: 12000, total: 12000 },
        { id: '2', description: 'Blood Panel - Comprehensive', quantity: 1, unitPrice: 4500, total: 4500 }
      ],
      subtotal: 16500, taxRate: 5, taxAmount: 825, discount: 500, total: 16825,
      status: 'pending', payments: [],
      template: 'modern', createdBy: userId as number, createdAt: now, updatedAt: now, syncStatus: 'synced'
    },
    {
      invoiceNumber: 'INV-2026-001247',
      companyId: companyId as number,
      branchId: 1,
      clientName: 'GreenLife Pharma',
      clientEmail: 'procurement@greenlife.bd',
      items: [
        { id: '1', description: 'Annual Service Contract', quantity: 1, unitPrice: 45000, total: 45000 }
      ],
      subtotal: 45000, taxRate: 10, taxAmount: 4500, discount: 0, total: 49500,
      status: 'due', payments: [],
      template: 'classic', createdBy: userId as number, createdAt: now, updatedAt: now, syncStatus: 'synced'
    }
  ])

  await db.certificates.bulkAdd([
    {
      certificateNumber: 'CERT-2026-00342',
      companyId: companyId as number,
      branchId: 1,
      recipientName: 'John Doe',
      recipientDetails: 'Age: 34, ID: BD-44556677',
      type: 'medical',
      template: 'ornate',
      bodyText: 'This is to certify that Mr. John Doe has undergone a complete medical examination and has been found to be in good health. He is fit to resume his professional duties without any restrictions.',
      issuedDate: now,
      doctorName: 'Dr. Sarah Rahman',
      doctorTitle: 'Chief Medical Officer',
      doctorLicense: 'BMDC-12345',
      status: 'issued',
      createdBy: userId as number,
      createdAt: now,
      updatedAt: now,
      syncStatus: 'synced'
    },
    {
      certificateNumber: 'CERT-2026-00343',
      companyId: companyId as number,
      branchId: 1,
      recipientName: 'Jane Smith',
      recipientDetails: 'Age: 28, ID: BD-99887766',
      type: 'medical',
      template: 'modern',
      bodyText: 'This certifies that Ms. Jane Smith has completed the required vaccination schedule and is medically cleared for international travel.',
      issuedDate: now,
      doctorName: 'Dr. Sarah Rahman',
      doctorTitle: 'Chief Medical Officer',
      doctorLicense: 'BMDC-12345',
      status: 'issued',
      createdBy: userId as number,
      createdAt: now,
      updatedAt: now,
      syncStatus: 'synced'
    },
    {
      certificateNumber: 'CERT-2026-00344',
      companyId: companyId as number,
      branchId: 1,
      recipientName: 'Robert Chen',
      recipientDetails: 'Age: 45, ID: BD-11223344',
      type: 'experience',
      template: 'minimal',
      bodyText: 'This is to certify that Mr. Robert Chen served as Senior Lab Technician at MedFlow Health Systems from January 2022 to December 2025. His performance was exemplary.',
      issuedDate: now,
      status: 'issued',
      createdBy: userId as number,
      createdAt: now,
      updatedAt: now,
      syncStatus: 'synced'
    }
  ])

  await db.activityLogs.bulkAdd([
    { userId: userId as number, companyId: companyId as number, action: 'invoice_generated', entityType: 'invoice', entityId: 1, metadata: { amount: 21000 }, createdAt: now },
    { userId: userId as number, companyId: companyId as number, action: 'certificate_issued', entityType: 'certificate', entityId: 1, metadata: { recipient: 'John Doe' }, createdAt: now },
    { userId: userId as number, companyId: companyId as number, action: 'payment_received', entityType: 'payment', entityId: 1, metadata: { method: 'bkash', amount: 21000 }, createdAt: now }
  ])
}

export type { Invoice, Certificate, Report, Company, Branch, User, ActivityLog, OfflineQueue }
