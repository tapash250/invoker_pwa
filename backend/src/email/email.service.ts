import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import * as nodemailer from 'nodemailer'
import * as handlebars from 'handlebars'

interface EmailTemplate {
  subject: string
  html: string
}

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter
  private readonly logger = new Logger(EmailService.name)
  private fromEmail: string

  constructor(private config: ConfigService) {
    // Configure SMTP (Resend, SendGrid, or any SMTP provider)
    this.transporter = nodemailer.createTransport({
      host: this.config.get('SMTP_HOST', 'smtp.resend.com'),
      port: parseInt(this.config.get('SMTP_PORT', '587')),
      secure: false,
      auth: {
        user: this.config.get('SMTP_USER', 'resend'),
        pass: this.config.get('SMTP_PASSWORD')!,
      },
    })

    this.fromEmail = this.config.get('FROM_EMAIL', 'noreply@invoker.app')
  }

  /**
   * Send email using template
   */
  async sendEmail(options: {
    to: string | string[]
    subject: string
    template: string
    context: Record<string, any>
  }): Promise<void> {
    const { to, subject, template, context } = options

    const compiledTemplate = handlebars.compile(template)
    const html = compiledTemplate(context)

    try {
      await this.transporter.sendMail({
        from: this.fromEmail,
        to: Array.isArray(to) ? to.join(',') : to,
        subject,
        html,
      })

      this.logger.log(`Email sent to ${to}`)
    } catch (error) {
      this.logger.error(`Failed to send email: ${error.message}`)
      throw new Error(`Email delivery failed: ${error.message}`)
    }
  }

  /**
   * Send invoice email to client
   */
  async sendInvoiceEmail(to: string, invoiceData: {
    invoiceNumber: string
    clientName: string
    amount: string
    dueDate: string
    companyName: string
    downloadUrl: string
  }): Promise<void> {
    const template = `
      <h2>Invoice from {{companyName}}</h2>
      <p>Dear {{clientName}},</p>
      <p>Please find your invoice details below:</p>
      <ul>
        <li><strong>Invoice Number:</strong> {{invoiceNumber}}</li>
        <li><strong>Amount:</strong> {{amount}}</li>
        <li><strong>Due Date:</strong> {{dueDate}}</li>
      </ul>
      <p><a href="{{downloadUrl}}" style="padding:10px 20px;background:#8B5CF6;color:white;text-decoration:none;border-radius:5px;">Download Invoice</a></p>
      <p>Thank you for your business!</p>
    `

    await this.sendEmail({
      to,
      subject: `Invoice ${invoiceData.invoiceNumber} from ${invoiceData.companyName}`,
      template,
      context: invoiceData,
    })
  }

  /**
   * Send certificate email
   */
  async sendCertificateEmail(to: string, certData: {
    recipientName: string
    certificateTitle: string
    companyName: string
    issueDate: string
    downloadUrl: string
  }): Promise<void> {
    const template = `
      <h2>Congratulations {{recipientName}}!</h2>
      <p>You have been awarded a certificate from {{companyName}}.</p>
      <ul>
        <li><strong>Certificate:</strong> {{certificateTitle}}</li>
        <li><strong>Issued On:</strong> {{issueDate}}</li>
      </ul>
      <p><a href="{{downloadUrl}}" style="padding:10px 20px;background:#8B5CF6;color:white;text-decoration:none;border-radius:5px;">Download Certificate</a></p>
    `

    await this.sendEmail({
      to,
      subject: `Your Certificate from ${certData.companyName}`,
      template,
      context: certData,
    })
  }

  /**
   * Send report email
   */
  async sendReportEmail(to: string, reportData: {
    reportTitle: string
    companyName: string
    period: string
    downloadUrl: string
  }): Promise<void> {
    const template = `
      <h2>Report from {{companyName}}</h2>
      <p>Your requested report is now available:</p>
      <ul>
        <li><strong>Report:</strong> {{reportTitle}}</li>
        <li><strong>Period:</strong> {{period}}</li>
      </ul>
      <p><a href="{{downloadUrl}}" style="padding:10px 20px;background:#8B5CF6;color:white;text-decoration:none;border-radius:5px;">Download Report</a></p>
    `

    await this.sendEmail({
      to,
      subject: `Report: ${reportData.reportTitle}`,
      template,
      context: reportData,
    })
  }

  /**
   * Send welcome email to new user
   */
  async sendWelcomeEmail(to: string, userData: {
    name: string
    companyName: string
    loginUrl: string
  }): Promise<void> {
    const template = `
      <h2>Welcome to Invoker, {{name}}!</h2>
      <p>You have been added to {{companyName}} on Invoker.</p>
      <p>Invoker is your all-in-one tool for creating invoices, reports, and certificates.</p>
      <p><a href="{{loginUrl}}" style="padding:10px 20px;background:#8B5CF6;color:white;text-decoration:none;border-radius:5px;">Get Started</a></p>
    `

    await this.sendEmail({
      to,
      subject: `Welcome to Invoker - ${userData.companyName}`,
      template,
      context: userData,
    })
  }
}
