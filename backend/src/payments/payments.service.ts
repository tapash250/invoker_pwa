import { Injectable, Logger } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name)

  constructor(private prisma: PrismaService) {}

  async findAll(companyId: string) {
    return this.prisma.invoice.findMany({
      where: { companyId, status: { in: ['PAID', 'DUE', 'PENDING'] } },
      select: { id: true, invoiceNumber: true, total: true, status: true, payments: true, clientName: true },
    })
  }

  async getStats(companyId: string) {
    const invoices = await this.prisma.invoice.findMany({
      where: { companyId },
      select: { total: true, status: true, payments: true },
    })

    const stats = { totalRevenue: 0, cashRevenue: 0, digitalRevenue: 0, pendingAmount: 0, totalTransactions: 0 }

    for (const inv of invoices) {
      const payments = (inv.payments as any[]) || []
      for (const p of payments) {
        if (!p || typeof p !== 'object') continue
        const amount = Number(p.amount || 0)
        stats.totalRevenue += amount
        stats.totalTransactions++
        if (p.method === 'CASH') stats.cashRevenue += amount
        else stats.digitalRevenue += amount
      }
      if (inv.status !== 'PAID') {
        stats.pendingAmount += Number(inv.total || 0)
      }
    }

    return stats
  }

  async create(data: any, companyId: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: data.invoiceId, companyId },
    })
    if (!invoice) throw new Error('Invoice not found')

    const payments = (invoice.payments as any[]) || []
    payments.push({
      method: data.method,
      amount: data.amount,
      date: new Date().toISOString(),
      note: data.note || '',
    })

    const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0)
    const status = totalPaid >= Number(invoice.total) ? 'PAID' : (totalPaid > 0 ? 'DUE' : invoice.status)

    return this.prisma.invoice.update({
      where: { id: data.invoiceId },
      data: { payments: payments as any, status },
    })
  }
}
