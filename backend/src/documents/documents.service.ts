import { Injectable, NotFoundException, Logger } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { StorageService } from '../storage/storage.service'
import { EmailService } from '../email/email.service'
import puppeteer from 'puppeteer'

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name)

  constructor(
    private prisma: PrismaService,
    private storage: StorageService,
    private email: EmailService,
  ) {}

  async generateInvoicePDF(invoice: any): Promise<string> {
    const html = this.buildInvoiceHTML(invoice)
    const pdfBuffer = await this.htmlToPDF(html)
    return this.uploadInvoicePdf(invoice.id, invoice.companyId, pdfBuffer)
  }

  async generateCertificatePDF(cert: any): Promise<string> {
    const html = this.buildCertificateHTML(cert)
    const pdfBuffer = await this.htmlToPDF(html)
    return this.uploadCertificatePdf(cert.id, cert.companyId, pdfBuffer)
  }

  async generateReportPDF(report: any): Promise<string> {
    const html = this.buildReportHTML(report)
    const pdfBuffer = await this.htmlToPDF(html)
    return this.uploadReportPdf(report.id, report.companyId, pdfBuffer)
  }

  private async htmlToPDF(html: string): Promise<Buffer> {
    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] })
    const page = await browser.newPage()
    await page.setContent(html, { waitUntil: 'networkidle0' })
    const pdf = await page.pdf({ format: 'A4', printBackground: true })
    await browser.close()
    return Buffer.from(pdf)
  }

  async uploadInvoicePdf(invoiceId: string, companyId: string, pdfBuffer: Buffer): Promise<string> {
    const invoice = await this.prisma.invoice.findUnique({ where: { id: invoiceId } })
    if (!invoice) throw new NotFoundException('Invoice not found')

    const filename = `invoice-${invoice.invoiceNumber || invoiceId}.pdf`
    const { publicUrl } = await this.storage.uploadFile(
      companyId, 'invoices', filename, pdfBuffer, 'application/pdf',
    )

    await this.prisma.invoice.update({ where: { id: invoiceId }, data: { pdfUrl: publicUrl } })
    this.logger.log(`Invoice PDF uploaded: ${publicUrl}`)
    return publicUrl
  }

  async uploadCertificatePdf(certificateId: string, companyId: string, pdfBuffer: Buffer): Promise<string> {
    const cert = await this.prisma.certificate.findUnique({ where: { id: certificateId } })
    if (!cert) throw new NotFoundException('Certificate not found')

    const filename = `certificate-${certificateId}.pdf`
    const { publicUrl } = await this.storage.uploadFile(
      companyId, 'certificates', filename, pdfBuffer, 'application/pdf',
    )

    await this.prisma.certificate.update({ where: { id: certificateId }, data: { pdfUrl: publicUrl } })
    this.logger.log(`Certificate PDF uploaded: ${publicUrl}`)
    return publicUrl
  }

  async uploadReportPdf(reportId: string, companyId: string, pdfBuffer: Buffer): Promise<string> {
    const report = await this.prisma.report.findUnique({ where: { id: reportId } })
    if (!report) throw new NotFoundException('Report not found')

    const filename = `report-${reportId}.pdf`
    const { publicUrl } = await this.storage.uploadFile(
      companyId, 'reports', filename, pdfBuffer, 'application/pdf',
    )

    await this.prisma.report.update({ where: { id: reportId }, data: { pdfUrl: publicUrl } })
    this.logger.log(`Report PDF uploaded: ${publicUrl}`)
    return publicUrl
  }

  async getDownloadUrl(documentPath: string): Promise<string> {
    return this.storage.getSignedUrl(documentPath, 3600)
  }

  async deleteDocument(type: 'invoice' | 'certificate' | 'report', id: string, companyId: string): Promise<void> {
    let path: string
    switch (type) {
      case 'invoice': {
        const inv = await this.prisma.invoice.findUnique({ where: { id } })
        if (!inv) throw new NotFoundException('Invoice not found')
        path = `${companyId}/invoices/invoice-${inv.invoiceNumber || id}.pdf`
        await this.prisma.invoice.update({ where: { id }, data: { pdfUrl: null } })
        break
      }
      case 'certificate': {
        const cert = await this.prisma.certificate.findUnique({ where: { id } })
        if (!cert) throw new NotFoundException('Certificate not found')
        path = `${companyId}/certificates/certificate-${id}.pdf`
        await this.prisma.certificate.update({ where: { id }, data: { pdfUrl: null } })
        break
      }
      case 'report': {
        const rep = await this.prisma.report.findUnique({ where: { id } })
        if (!rep) throw new NotFoundException('Report not found')
        path = `${companyId}/reports/report-${id}.pdf`
        await this.prisma.report.update({ where: { id }, data: { pdfUrl: null } })
        break
      }
    }
    await this.storage.delete(path)
    this.logger.log(`${type} document deleted: ${path}`)
  }

  async sendInvoiceByEmail(invoiceId: string): Promise<void> {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { company: true },
    })

    if (!invoice) throw new NotFoundException('Invoice not found')
    if (!invoice.clientEmail) throw new Error('Client has no email')

    const signedUrl = await this.getDownloadUrl(
      `${invoice.companyId}/invoices/invoice-${invoice.invoiceNumber || invoiceId}.pdf`,
    )

    await this.email.sendInvoiceEmail(invoice.clientEmail, {
      invoiceNumber: invoice.invoiceNumber,
      clientName: invoice.clientName,
      amount: `₹${invoice.total.toFixed(2)}`,
      dueDate: invoice.createdAt.toLocaleDateString('en-IN'),
      companyName: invoice.company.name,
      downloadUrl: signedUrl,
    })

    this.logger.log(`Invoice email sent to ${invoice.clientEmail}`)
  }

  async sendCertificateByEmail(certificateId: string): Promise<void> {
    const certificate = await this.prisma.certificate.findUnique({
      where: { id: certificateId },
      include: { company: true },
    })

    if (!certificate) throw new NotFoundException('Certificate not found')

    const signedUrl = await this.getDownloadUrl(
      `${certificate.companyId}/certificates/certificate-${certificateId}.pdf`,
    )

    await this.email.sendCertificateEmail(certificate.recipientName, {
      recipientName: certificate.recipientName,
      certificateTitle: certificate.type,
      companyName: certificate.company.name,
      issueDate: certificate.issuedDate.toLocaleDateString('en-IN'),
      downloadUrl: signedUrl,
    })

    this.logger.log(`Certificate email prepared for ${certificate.recipientName}`)
  }

  async sendReportByEmail(reportId: string, to: string): Promise<void> {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
      include: { company: true },
    })

    if (!report) throw new NotFoundException('Report not found')

    const signedUrl = await this.getDownloadUrl(
      `${report.companyId}/reports/report-${reportId}.pdf`,
    )

    await this.email.sendReportEmail(to, {
      reportTitle: report.title,
      companyName: report.company.name,
      period: `${report.periodStart?.toLocaleDateString('en-IN') || ''} - ${report.periodEnd?.toLocaleDateString('en-IN') || ''}`,
      downloadUrl: signedUrl,
    })

    this.logger.log(`Report email sent to ${to}`)
  }

  private buildInvoiceHTML(inv: any): string {
    return `<html><body style="font-family:Arial;padding:40px">
      <h1>Invoice #${inv.invoiceNumber}</h1>
      <p><strong>Client:</strong> ${inv.clientName}</p>
      <p><strong>Amount:</strong> ₹${inv.total}</p>
      <p><strong>Status:</strong> ${inv.status}</p>
    </body></html>`
  }

  private buildCertificateHTML(cert: any): string {
    return `<html><body style="font-family:Arial;padding:40px;text-align:center">
      <h1>Certificate</h1>
      <p>This certifies that <strong>${cert.recipientName}</strong></p>
      <p>has been recognized for <strong>${cert.type}</strong></p>
      <p>Issued on ${cert.issuedDate?.toLocaleDateString()}</p>
    </body></html>`
  }

  private buildReportHTML(rep: any): string {
    return `<html><body style="font-family:Arial;padding:40px">
      <h1>${rep.title}</h1>
      <p><strong>Period:</strong> ${rep.periodStart?.toLocaleDateString()} - ${rep.periodEnd?.toLocaleDateString()}</p>
      <p><strong>Category:</strong> ${rep.category}</p>
    </body></html>`
  }
}
