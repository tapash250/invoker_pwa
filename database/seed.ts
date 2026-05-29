import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create company
  const company = await prisma.company.create({
    data: {
      name: 'MedFlow Health Systems',
      slug: 'medflow-health',
      address: '123 Healthcare Ave, Dhaka 1205',
      phone: '+880 1234-567890',
      email: 'admin@medflow.health',
      taxId: 'BD-VAT-987654321',
      currency: 'BDT',
    },
  })

  // Create default branch
  const branch = await prisma.branch.create({
    data: {
      companyId: company.id,
      name: 'Main Hospital',
      address: '123 Healthcare Ave',
      phone: '+880 1234-567890',
      isDefault: true,
    },
  })

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 12)
  const user = await prisma.user.create({
    data: {
      email: 'sarah@medflow.health',
      password: hashedPassword,
      name: 'Dr. Sarah Rahman',
      role: 'ADMIN',
      companyId: company.id,
      branchId: branch.id,
      permissions: ['invoices:*', 'certificates:*', 'reports:*', 'payments:*', 'settings:*', 'users:*'],
    },
  })

  // Create sample invoice
  await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-2026-001245',
      companyId: company.id,
      branchId: branch.id,
      clientName: 'City General Hospital',
      clientEmail: 'billing@citygeneral.org',
      items: [
        { id: '1', description: 'MRI Scan - Full Body', quantity: 1, unitPrice: 15000, total: 15000 },
        { id: '2', description: 'Consultation - Cardiology', quantity: 2, unitPrice: 2500, total: 5000 },
      ],
      subtotal: 20000,
      taxRate: 5,
      taxAmount: 1000,
      discount: 0,
      total: 21000,
      status: 'PAID',
      paymentMethod: 'BKASH',
      payments: [
        { id: 'p1', amount: 21000, method: 'BKASH', transactionId: 'BK9X7A2P', paidAt: new Date().toISOString(), notes: 'Paid via bKash' },
      ],
      template: 'modern',
      createdBy: user.id,
    },
  })

  // Create sample certificate
  await prisma.certificate.create({
    data: {
      certificateNumber: 'CERT-2026-00342',
      companyId: company.id,
      branchId: branch.id,
      recipientName: 'John Doe',
      recipientDetails: 'Age: 34, ID: BD-44556677',
      type: 'MEDICAL',
      template: 'ornate',
      bodyText: 'This is to certify that Mr. John Doe has undergone a complete medical examination and has been found to be in good health.',
      issuedDate: new Date(),
      doctorName: 'Dr. Sarah Rahman',
      doctorTitle: 'Chief Medical Officer',
      doctorLicense: 'BMDC-12345',
      status: 'ISSUED',
      createdBy: user.id,
    },
  })

  console.log('✅ Seed completed successfully')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
