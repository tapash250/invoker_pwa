import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { DocumentsService } from '../documents/documents.service'

@Injectable()
export class InvoicesService {
  constructor(private prisma: PrismaService, private docs: DocumentsService) {}

  async findAll(companyId: string, user: any) {
    const where: any = { companyId }
    if (user.role === 'STAFF') where.createdBy = user.userId
    return this.prisma.invoice.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { creator: { select: { name: true, email: true } }, branch: { select: { name: true } } }
    })
  }

  async findOne(id: string, user: any) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id },
      include: { creator: { select: { name: true, email: true } }, branch: { select: { name: true } }, company: true }
    })
    if (!invoice) throw new NotFoundException('Invoice not found')
    if (invoice.companyId !== user.companyId) throw new ForbiddenException()
    return invoice
  }

  async create(data: any, user: any) {
    const invoice = await this.prisma.invoice.create({
      data: {
        ...data,
        companyId: user.companyId,
        branchId: data.branchId || user.branchId,
        createdBy: user.userId,
        status: data.status || 'DRAFT',
      },
      include: { company: true }
    })

    // Generate PDF
    if (invoice.status !== 'DRAFT') {
      const pdfUrl = await this.docs.generateInvoicePDF(invoice)
      await this.prisma.invoice.update({ where: { id: invoice.id }, data: { pdfUrl } })
    }

    // Log activity
    await this.prisma.activityLog.create({
      data: {
        userId: user.userId,
        companyId: user.companyId,
        action: 'invoice_created',
        entityType: 'INVOICE',
        entityId: invoice.id,
        metadata: { total: invoice.total, clientName: invoice.clientName }
      }
    })

    return invoice
  }

  async update(id: string, data: any, user: any) {
    const existing = await this.findOne(id, user)
    const invoice = await this.prisma.invoice.update({
      where: { id },
      data: { ...data, updatedAt: new Date() },
      include: { company: true }
    })

    if (data.status && data.status !== 'DRAFT' && !existing.pdfUrl) {
      const pdfUrl = await this.docs.generateInvoicePDF(invoice)
      await this.prisma.invoice.update({ where: { id }, data: { pdfUrl } })
    }

    return invoice
  }

  async delete(id: string, user: any) {
    await this.findOne(id, user)
    await this.prisma.invoice.delete({ where: { id } })
    return { success: true }
  }

  async recordPayment(id: string, data: { amount: number; method: string; transactionId?: string; notes?: string }, user: any) {
    const invoice = await this.findOne(id, user)
    const payments = Array.isArray(invoice.payments) ? invoice.payments : []
    const newPayment = {
      id: `pay-${Date.now()}`,
      amount: data.amount,
      method: data.method,
      transactionId: data.transactionId,
      paidAt: new Date().toISOString(),
      notes: data.notes
    }
    const totalPaid = payments.reduce((sum: number, p: any) => sum + (p.amount || 0), 0) + data.amount
    const status = totalPaid >= Number(invoice.total) ? 'PAID' : totalPaid > 0 ? 'PENDING' : invoice.status

    const updated = await this.prisma.invoice.update({
      where: { id },
      data: {
        payments: [...payments, newPayment] as any,
        status: status as any,
        paymentMethod: data.method as any,
        updatedAt: new Date()
      }
    })

    await this.prisma.activityLog.create({
      data: {
        userId: user.userId,
        companyId: user.companyId,
        action: 'payment_received',
        entityType: 'PAYMENT',
        entityId: invoice.id,
        metadata: { amount: data.amount, method: data.method }
      }
    })

    return updated
  }

  async getStats(companyId: string) {
    const [total, paid, pending, due, revenue] = await Promise.all([
      this.prisma.invoice.count({ where: { companyId } }),
      this.prisma.invoice.count({ where: { companyId, status: 'PAID' } }),
      this.prisma.invoice.count({ where: { companyId, status: 'PENDING' } }),
      this.prisma.invoice.count({ where: { companyId, status: 'DUE' } }),
      this.prisma.invoice.aggregate({
        where: { companyId, status: 'PAID' },
        _sum: { total: true }
      })
    ])
    return { total, paid, pending, due, revenue: revenue._sum.total || 0 }
  }
}
