import { Injectable, BadRequestException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  // Cash Payment (offline)
  async recordCashPayment(invoiceId: string, amount: number, notes?: string) {
    const invoice = await this.prisma.invoice.findUnique({ where: { id: invoiceId } })
    if (!invoice) throw new BadRequestException('Invoice not found')

    const payments = Array.isArray(invoice.payments) ? invoice.payments : []
    const newPayment = {
      id: `cash-${Date.now()}`,
      amount,
      method: 'CASH',
      paidAt: new Date().toISOString(),
      notes: notes || 'Cash payment',
    }

    const totalPaid = payments.reduce((sum: number, p: any) => sum + (p.amount || 0), 0) + amount
    const status = totalPaid >= Number(invoice.total) ? 'PAID' : totalPaid > 0 ? 'PENDING' : invoice.status

    return this.prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        payments: [...payments, newPayment] as any,
        status: status as any,
        updatedAt: new Date(),
      },
    })
  }

  async getPaymentStats(companyId: string) {
    const invoices = await this.prisma.invoice.findMany({
      where: { companyId },
      select: { status: true, total: true, payments: true },
    })

    const stats = {
      totalRevenue: 0,
      cashRevenue: 0,
      pendingAmount: 0,
      totalTransactions: 0,
    }

    for (const inv of invoices) {
      if (inv.status === 'PAID') {
        stats.totalRevenue += Number(inv.total)
      } else {
        stats.pendingAmount += Number(inv.total)
      }

      const payments = Array.isArray(inv.payments) ? inv.payments : []
      for (const p of payments) {
        stats.totalTransactions++
        if (p.method === 'CASH') {
          stats.cashRevenue += p.amount || 0
        }
      }
    }

    return stats
  }
}
