import { Injectable, NotFoundException, Logger } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { StorageService } from '../storage/storage.service'
import { EmailService } from '../email/email.service'
import { Invoice, Report, Certificate } from '@prisma/client'

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name)

  constructor(
    private prisma: PrismaService,
    private storage: StorageService,
    private email: EmailService,
  ) {}

  /**
   * Upload invoice PDF and store reference
   * Path: company_id/invoices/invoice-{id}.pdf
   */
  async uploadInvoicePdf(
    invoiceId: string,
    companyId: string,
    pdfBuffer: Buffer,
  ): Promise<string> {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { company: true },
    })

    if (!invoice) throw new NotFoundException('Invoice not found')

    const filename = `invoice-${invoice.invoiceNumber || invoiceId}.pdf`

    const { publicUrl } = await this.storage.uploadFile(
      companyId,
      'invoices',
      filename,
      pdfBuffer,
      'application/pdf',
    )

    await this.prisma.invoice.update({
      where: { id: invoiceId },
      data: { pdfUrl: publicUrl },
    })

    this.logger.log(`Invoice PDF uploaded: ${publicUrl}`)
    return publicUrl
  }

  /**
   * Upload certificate PDF
   * Path: company_id/certificates/certificate-{id}.pdf
   */
  async uploadCertificatePdf(
    certificateId: string,
    companyId: string,
    pdfBuffer: Buffer,
  ): Promise<string> {
    const certificate = await this.prisma.certificate.findUnique({
      where: { id: certificateId },
    })

    if (!certificate) throw new NotFoundException('Certificate not found')

    const filename = `certificate-${certificateId}.pdf`

    const { publicUrl } = await this.storage.uploadFile(
      companyId,
      'certificates',
      filename,
      pdfBuffer,
      'application/pdf',
    )

    await this.prisma.certificate.update({
      where: { id: certificateId },
      data: { pdfUrl: publicUrl },
    })

    this.logger.log(`Certificate PDF uploaded: ${publicUrl}`)
    return publicUrl
  }

  /**
   * Upload report PDF
   * Path: company_id/reports/report-{id}.pdf
   */
  async uploadReportPdf(
    reportId: string,
    companyId: string,
    pdfBuffer: Buffer,
  ): Promise<string> {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
    })

    if (!report) throw new NotFoundException('Report not found')

    const filename = `report-${reportId}.pdf`

    const { publicUrl } = await this.storage.uploadFile(
      companyId,
      'reports',
      filename,
      pdfBuffer,
      'application/pdf',
    )

    await this.prisma.report.update({
      where: { id: reportId },
      data: { pdfUrl: publicUrl },
    })

    this.logger.log(`Report PDF uploaded: ${publicUrl}`)
    return publicUrl
  }

  /**
   * Get signed download URL for any document
   */
  async getDownloadUrl(documentPath: string): Promise<string> {
    return this.storage.getSignedUrl(documentPath, 3600)
  }

  /**
   * Delete document from storage and update DB
   */
  async deleteDocument(
    type: 'invoice' | 'certificate' | 'report',
    id: string,
    companyId: string,
  ): Promise<void> {
    let document: Invoice | Certificate | Report
    let path: string

    switch (type) {
      case 'invoice':
        document = await this.prisma.invoice.findUnique({ where: { id } })
        if (!document) throw new NotFoundException('Invoice not found')
        path = `${companyId}/invoices/invoice-${(document as Invoice).invoiceNumber || id}.pdf`
        await this.prisma.invoice.update({ where: { id }, data: { pdfUrl: null } })
        break
      case 'certificate':
        document = await this.prisma.certificate.findUnique({ where: { id } })
        if (!document) throw new NotFoundException('Certificate not found')
        path = `${companyId}/certificates/certificate-${id}.pdf`
        await this.prisma.certificate.update({ where: { id }, data: { pdfUrl: null } })
        break
      case 'report':
        document = await this.prisma.report.findUnique({ where: { id } })
        if (!document) throw new NotFoundException('Report not found')
        path = `${companyId}/reports/report-${id}.pdf`
        await this.prisma.report.update({ where: { id }, data: { pdfUrl: null } })
        break
    }

    await this.storage.delete(path)
    this.logger.log(`${type} document deleted: ${path}`)
  }

  /**
   * Send invoice via email
   */
  async sendInvoiceByEmail(invoiceId: string): Promise<void> {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { company: true, client: true },
    })

    if (!invoice) throw new NotFoundException('Invoice not found')
    if (!invoice.client?.email) throw new Error('Client has no email')

    const signedUrl = await this.getDownloadUrl(
      `${invoice.companyId}/invoices/invoice-${invoice.invoiceNumber || invoiceId}.pdf`,
    )

    await this.email.sendInvoiceEmail(invoice.client.email, {
      invoiceNumber: invoice.invoiceNumber,
      clientName: invoice.client.name,
      amount: `₹${invoice.totalAmount.toFixed(2)}`,
      dueDate: invoice.dueDate.toLocaleDateString('en-IN'),
      companyName: invoice.company.name,
      downloadUrl: signedUrl,
    })

    this.logger.log(`Invoice email sent to ${invoice.client.email}`)
  }

  /**
   * Send certificate via email
   */
  async sendCertificateByEmail(certificateId: string): Promise<void> {
    const certificate = await this.prisma.certificate.findUnique({
      where: { id: certificateId },
      include: { company: true },
    })

    if (!certificate) throw new NotFoundException('Certificate not found')
    if (!certificate.recipientEmail) throw new Error('Recipient has no email')

    const signedUrl = await this.getDownloadUrl(
      `${certificate.companyId}/certificates/certificate-${certificateId}.pdf`,
    )

    await this.email.sendCertificateEmail(certificate.recipientEmail, {
      recipientName: certificate.recipientName,
      certificateTitle: certificate.title,
      companyName: certificate.company.name,
      issueDate: certificate.issueDate.toLocaleDateString('en-IN'),
      downloadUrl: signedUrl,
    })

    this.logger.log(`Certificate email sent to ${certificate.recipientEmail}`)
  }

  /**
   * Send report via email
   */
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
      period: `${report.startDate.toLocaleDateString('en-IN')} - ${report.endDate.toLocaleDateString('en-IN')}`,
      downloadUrl: signedUrl,
    })

    this.logger.log(`Report email sent to ${to}`)
  }
}
