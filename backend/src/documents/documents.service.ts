import { Injectable } from '@nestjs/common'
import puppeteer from 'puppeteer'
import * as QRCode from 'qrcode'
import { StorageService } from '../storage/storage.service'

@Injectable()
export class DocumentsService {
  constructor(private storage: StorageService) {}

  async generateInvoicePDF(invoice: any): Promise<string> {
    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] })
    const page = await browser.newPage()

    const qrDataUrl = await QRCode.toDataURL(`https://invoker.app/verify/${invoice.invoiceNumber}`, { width: 120 })

    const itemsHtml = (invoice.items || []).map((item: any) => `
      <tr>
        <td style="padding:12px;border-bottom:1px solid #E8E0D5">${item.description}</td>
        <td style="padding:12px;border-bottom:1px solid #E8E0D5;text-align:center">${item.quantity}</td>
        <td style="padding:12px;border-bottom:1px solid #E8E0D5;text-align:right">${item.unitPrice.toLocaleString()}</td>
        <td style="padding:12px;border-bottom:1px solid #E8E0D5;text-align:right;font-weight:600">${item.total.toLocaleString()}</td>
      </tr>
    `).join('')

    const paymentsHtml = (invoice.payments || []).map((p: any) => `
      <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f0f0f0">
        <span style="font-size:12px;color:#6B6B7B">${new Date(p.paidAt).toLocaleDateString()} • ${p.method.toUpperCase()}</span>
        <span style="font-size:12px;font-weight:600">${p.amount.toLocaleString()}</span>
      </div>
    `).join('')

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        * { margin:0;padding:0;box-sizing:border-box }
        body { font-family:'Inter',system-ui,sans-serif;color:#1E1E2E;line-height:1.5 }
        .header { background:linear-gradient(135deg,#8B5CF6,#EC4899);padding:40px 30px;color:white }
        .header h1 { font-size:32px;font-weight:700 }
        .header .meta { font-size:12px;opacity:0.9;margin-top:4px }
        .content { padding:30px }
        .section-title { font-size:12px;text-transform:uppercase;letter-spacing:0.05em;color:#9B9BAB;margin-bottom:12px;font-weight:600 }
        .client-info { margin-bottom:30px }
        .client-info p { font-size:14px;color:#6B6B7B;margin:4px 0 }
        .client-info .name { font-size:18px;font-weight:700;color:#1E1E2E }
        table { width:100%;border-collapse:collapse;margin-bottom:30px }
        th { background:#F5EDE4;padding:12px;text-align:left;font-size:12px;text-transform:uppercase;color:#6B6B7B;font-weight:600 }
        .totals { border-top:2px solid #8B5CF6;padding-top:20px }
        .total-row { display:flex;justify-content:space-between;margin:8px 0;font-size:14px }
        .total-row.grand { font-size:22px;font-weight:700;color:#8B5CF6;margin-top:16px;padding-top:16px;border-top:2px solid #E8E0D5 }
        .footer { background:#FAF6F1;padding:20px 30px;text-align:center;font-size:11px;color:#9B9BAB }
        .qr-section { text-align:center;margin-top:20px }
        .qr-section img { width:100px;height:100px }
        .qr-section p { font-size:10px;color:#9B9BAB;margin-top:4px }
        .payments { margin-top:20px;padding:16px;background:#FAF6F1;border-radius:12px }
        .payments h4 { font-size:12px;text-transform:uppercase;color:#6B6B7B;margin-bottom:8px }
        .status-badge { display:inline-block;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:600;text-transform:uppercase }
        .status-paid { background:#dcfce7;color:#166534 }
        .status-pending { background:#fef3c7;color:#92400e }
        .status-due { background:#fee2e2;color:#991b1b }
      </style>
    </head>
    <body>
      <div class="header">
        <div style="display:flex;justify-content:space-between;align-items:flex-start">
          <div>
            <h2 style="font-size:18px;font-weight:600">${invoice.company?.name || 'Your Company'}</h2>
            <p class="meta">${invoice.company?.address || ''}</p>
            <p class="meta">${invoice.company?.phone || ''} • ${invoice.company?.email || ''}</p>
          </div>
          <div style="text-align:right">
            <h1>INVOICE</h1>
            <p class="meta">#${invoice.invoiceNumber}</p>
            <p class="meta">${new Date(invoice.createdAt).toLocaleDateString()}</p>
            <span class="status-badge status-${invoice.status.toLowerCase()}">${invoice.status}</span>
          </div>
        </div>
      </div>
      <div class="content">
        <div class="client-info">
          <p class="section-title">Bill To</p>
          <p class="name">${invoice.clientName}</p>
          ${invoice.clientEmail ? `<p>${invoice.clientEmail}</p>` : ''}
          ${invoice.clientPhone ? `<p>${invoice.clientPhone}</p>` : ''}
          ${invoice.clientAddress ? `<p>${invoice.clientAddress}</p>` : ''}
        </div>
        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th style="text-align:center">Qty</th>
              <th style="text-align:right">Unit Price</th>
              <th style="text-align:right">Total</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>
        <div class="totals">
          <div class="total-row"><span style="color:#6B6B7B">Subtotal</span><span>${invoice.subtotal.toLocaleString()}</span></div>
          <div class="total-row"><span style="color:#6B6B7B">Tax (${invoice.taxRate}%)</span><span>${invoice.taxAmount.toLocaleString()}</span></div>
          ${invoice.discount > 0 ? `<div class="total-row"><span style="color:#6B6B7B">Discount</span><span style="color:#EF4444">-${invoice.discount.toLocaleString()}</span></div>` : ''}
          <div class="total-row grand"><span>Total</span><span>${invoice.total.toLocaleString()} ${invoice.company?.currency || 'BDT'}</span></div>
        </div>
        ${paymentsHtml ? `<div class="payments"><h4>Payment Records</h4>${paymentsHtml}</div>` : ''}
        <div class="qr-section">
          <img src="${qrDataUrl}" alt="QR Code" />
          <p>Scan to verify authenticity</p>
        </div>
      </div>
      <div class="footer">
        Generated by Invoker • ${invoice.company?.name || ''} • ${new Date().toLocaleDateString()}
      </div>
    </body>
    </html>`

    await page.setContent(html, { waitUntil: 'networkidle0' })
    const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } })
    await browser.close()

    const key = `invoices/${invoice.companyId}/${invoice.invoiceNumber}.pdf`
    return this.storage.uploadBuffer(key, pdfBuffer, 'application/pdf')
  }

  async generateCertificatePDF(cert: any): Promise<string> {
    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] })
    const page = await browser.newPage()

    const borderStyle = cert.template === 'ornate'
      ? 'border:8px double #D4AF37;padding:40px;background:linear-gradient(135deg,#FFF8E7,#FFFEF0)'
      : cert.template === 'modern'
      ? 'border-top:6px solid #8B5CF6;border-bottom:6px solid #EC4899;padding:40px'
      : 'border:2px solid #E8E0D5;padding:40px'

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        * { margin:0;padding:0;box-sizing:border-box }
        body { font-family:'Georgia','Times New Roman',serif;color:#1E1E2E;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#f5f5f5 }
        .certificate { width:800px;background:white;${borderStyle};text-align:center }
        .company { font-size:14px;color:#6B6B7B;margin-bottom:20px }
        .title { font-size:42px;font-weight:700;margin:30px 0;color:${cert.template === 'ornate' ? '#B8860B' : '#8B5CF6'} }
        .recipient { font-size:28px;font-weight:700;color:#1E1E2E;margin:20px 0 }
        .body { font-size:16px;color:#4a4a5a;line-height:1.8;max-width:600px;margin:30px auto }
        .date { font-size:14px;color:#6B6B7B;margin-top:30px }
        .signature { margin-top:50px;display:flex;justify-content:center;gap:80px }
        .sig-block { text-align:center }
        .sig-line { width:200px;border-top:1px solid #1E1E2E;margin-bottom:8px }
        .sig-name { font-size:14px;font-weight:600 }
        .sig-title { font-size:12px;color:#6B6B7B }
        .number { font-size:12px;color:#9B9BAB;margin-top:20px }
      </style>
    </head>
    <body>
      <div class="certificate">
        <p class="company">${cert.company?.name || 'Your Organization'}</p>
        <p class="company">${cert.company?.address || ''}</p>
        <h1 class="title">${cert.type === 'MEDICAL' ? 'MEDICAL CERTIFICATE' : cert.type === 'EXPERIENCE' ? 'EXPERIENCE CERTIFICATE' : 'CERTIFICATE'}</h1>
        <p style="font-size:14px;color:#6B6B7B">This is to certify that</p>
        <p class="recipient">${cert.recipientName}</p>
        ${cert.recipientDetails ? `<p style="font-size:13px;color:#6B6B7B">${cert.recipientDetails}</p>` : ''}
        <p class="body">${cert.bodyText}</p>
        <p class="date">Issued on ${new Date(cert.issuedDate).toLocaleDateString()}</p>
        ${cert.expiryDate ? `<p class="date">Valid until ${new Date(cert.expiryDate).toLocaleDateString()}</p>` : ''}
        <div class="signature">
          ${cert.doctorName ? `
          <div class="sig-block">
            <div class="sig-line"></div>
            <p class="sig-name">${cert.doctorName}</p>
            <p class="sig-title">${cert.doctorTitle || 'Authorized Signatory'}</p>
            <p class="sig-title">License: ${cert.doctorLicense || 'N/A'}</p>
          </div>
          ` : ''}
        </div>
        <p class="number">Certificate No: ${cert.certificateNumber}</p>
      </div>
    </body>
    </html>`

    await page.setContent(html, { waitUntil: 'networkidle0' })
    const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true })
    await browser.close()

    const key = `certificates/${cert.companyId}/${cert.certificateNumber}.pdf`
    return this.storage.uploadBuffer(key, pdfBuffer, 'application/pdf')
  }

  async generateReportPDF(report: any): Promise<string> {
    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] })
    const page = await browser.newPage()

    const sectionsHtml = (report.sections || []).map((s: any, i: number) => `
      <div style="margin-bottom:30px">
        <h3 style="font-size:18px;font-weight:700;color:#1E1E2E;margin-bottom:12px;display:flex;align-items:center;gap:8px">
          <span style="width:28px;height:28px;background:linear-gradient(135deg,#8B5CF6,#EC4899);color:white;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700">${i+1}</span>
          ${s.heading}
        </h3>
        <p style="font-size:14px;color:#4a4a5a;line-height:1.7">${s.content}</p>
      </div>
    `).join('')

    const metricsHtml = report.metrics ? Object.entries(report.metrics).map(([k, v]) => `
      <div style="background:#FAF6F1;padding:16px;border-radius:12px;text-align:center">
        <p style="font-size:24px;font-weight:700;color:#8B5CF6">${Number(v).toLocaleString()}</p>
        <p style="font-size:10px;text-transform:uppercase;color:#6B6B7B;letter-spacing:0.05em">${k.replace(/_/g,' ')}</p>
      </div>
    `).join('') : ''

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        * { margin:0;padding:0;box-sizing:border-box }
        body { font-family:'Inter',system-ui,sans-serif;color:#1E1E2E }
        .header { background:linear-gradient(135deg,#8B5CF6,#EC4899);padding:30px;color:white }
        .header h1 { font-size:24px;font-weight:700 }
        .header p { font-size:12px;opacity:0.9 }
        .content { padding:30px }
        .summary { background:#FAF6F1;padding:20px;border-radius:12px;margin-bottom:30px }
        .summary h3 { font-size:14px;font-weight:700;margin-bottom:8px }
        .summary p { font-size:13px;color:#4a4a5a;line-height:1.6 }
        .metrics { display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:30px }
        .footer { background:#FAF6F1;padding:16px;text-align:center;font-size:11px;color:#9B9BAB }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${report.title}</h1>
        <p>${report.company?.name || ''} • ${new Date(report.createdAt).toLocaleDateString()} • Report #${report.reportNumber}</p>
      </div>
      <div class="content">
        ${report.summary ? `
        <div class="summary">
          <h3>Executive Summary</h3>
          <p>${report.summary}</p>
        </div>` : ''}
        ${metricsHtml ? `<div class="metrics">${metricsHtml}</div>` : ''}
        ${sectionsHtml}
      </div>
      <div class="footer">
        Generated by Invoker • Page 1 of 1 • ${new Date().toLocaleDateString()}
      </div>
    </body>
    </html>`

    await page.setContent(html, { waitUntil: 'networkidle0' })
    const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true })
    await browser.close()

    const key = `reports/${report.companyId}/${report.reportNumber}.pdf`
    return this.storage.uploadBuffer(key, pdfBuffer, 'application/pdf')
  }
}
