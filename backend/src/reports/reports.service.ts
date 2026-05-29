import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { DocumentsService } from '../documents/documents.service'

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService, private docs: DocumentsService) {}

  async findAll(companyId: string, user: any) {
    const where: any = { companyId }
    if (user.role === 'STAFF') where.createdBy = user.userId
    return this.prisma.report.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { creator: { select: { name: true } }, branch: { select: { name: true } } }
    })
  }

  async findOne(id: string, user: any) {
    const report = await this.prisma.report.findUnique({
      where: { id },
      include: { creator: { select: { name: true } }, company: true, branch: { select: { name: true } } }
    })
    if (!report) throw new NotFoundException('Report not found')
    if (report.companyId !== user.companyId) throw new ForbiddenException()
    return report
  }

  async create(data: any, user: any) {
    const report = await this.prisma.report.create({
      data: {
        ...data,
        companyId: user.companyId,
        branchId: data.branchId || user.branchId,
        createdBy: user.userId,
      },
      include: { company: true }
    })

    if (report.status === 'GENERATED') {
      const pdfUrl = await this.docs.generateReportPDF(report)
      await this.prisma.report.update({ where: { id: report.id }, data: { pdfUrl } })
    }

    return report
  }

  async update(id: string, data: any, user: any) {
    await this.findOne(id, user)
    return this.prisma.report.update({
      where: { id },
      data: { ...data, updatedAt: new Date() },
    })
  }

  async delete(id: string, user: any) {
    await this.findOne(id, user)
    await this.prisma.report.delete({ where: { id } })
    return { success: true }
  }

  async generateFinancialReport(companyId: string, periodStart: Date, periodEnd: Date) {
    const invoices = await this.prisma.invoice.findMany({
      where: {
        companyId,
        createdAt: { gte: periodStart, lte: periodEnd },
      },
      select: { status: true, total: true, taxAmount: true, discount: true, payments: true },
    })

    const metrics = {
      total_revenue: 0,
      total_invoices: invoices.length,
      paid_invoices: 0,
      pending_amount: 0,
      total_tax: 0,
      total_discount: 0,
      collection_rate: 0,
    }

    for (const inv of invoices) {
      metrics.total_revenue += Number(inv.total)
      metrics.total_tax += Number(inv.taxAmount)
      metrics.total_discount += Number(inv.discount)
      if (inv.status === 'PAID') {
        metrics.paid_invoices++
      } else {
        metrics.pending_amount += Number(inv.total)
      }
    }

    metrics.collection_rate = invoices.length > 0 ? Math.round((metrics.paid_invoices / invoices.length) * 100) : 0

    return {
      title: `Financial Report ${periodStart.toLocaleDateString()} - ${periodEnd.toLocaleDateString()}`,
      category: 'financial',
      metrics,
      sections: [
        { id: 'summary', heading: 'Revenue Summary', content: `Total revenue for the period was ${metrics.total_revenue.toLocaleString()} with a collection rate of ${metrics.collection_rate}%.`, type: 'text' },
        { id: 'breakdown', heading: 'Payment Breakdown', content: `Paid invoices: ${metrics.paid_invoices}, Pending amount: ${metrics.pending_amount.toLocaleString()}`, type: 'text' },
      ],
    }
  }
}
