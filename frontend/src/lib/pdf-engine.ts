import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import QRCode from 'qrcode'
import { formatCurrency, formatDate } from './utils'
import type { Invoice, Certificate, Report, Company } from './db'

const PRIMARY_COLOR = [139, 92, 246]
const ACCENT_PINK = [236, 72, 153]
const DARK_TEXT = [30, 30, 46]
const LIGHT_TEXT = [107, 107, 123]

function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)] : PRIMARY_COLOR
}

export async function generateInvoicePDF(invoice: Invoice, company: Company): Promise<Blob> {
  const doc = new jsPDF('p', 'mm', 'a4')
  const pageW = doc.internal.pageSize.getWidth()
  const pageH = doc.internal.pageSize.getHeight()
  const margin = 20
  let y = margin

  // Header background
  doc.setFillColor(...PRIMARY_COLOR)
  doc.rect(0, 0, pageW, 45, 'F')

  // Company info (left)
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.text(company.name, margin, y + 8)

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text(company.address || '', margin, y + 15)
  doc.text(`Phone: ${company.phone || 'N/A'}`, margin, y + 20)
  doc.text(`Email: ${company.email || 'N/A'}`, margin, y + 25)
  doc.text(`Tax ID: ${company.taxId || 'N/A'}`, margin, y + 30)

  // Invoice title (right)
  doc.setFontSize(28)
  doc.setFont('helvetica', 'bold')
  doc.text('INVOICE', pageW - margin, y + 10, { align: 'right' })

  doc.setFontSize(11)
  doc.text(`#${invoice.invoiceNumber}`, pageW - margin, y + 18, { align: 'right' })
  doc.text(`Date: ${formatDate(invoice.createdAt)}`, pageW - margin, y + 24, { align: 'right' })
  doc.text(`Status: ${invoice.status.toUpperCase()}`, pageW - margin, y + 30, { align: 'right' })

  y = 55

  // Bill To section
  doc.setTextColor(...DARK_TEXT)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('BILL TO', margin, y)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(invoice.clientName, margin, y + 6)
  if (invoice.clientEmail) doc.text(invoice.clientEmail, margin, y + 11)
  if (invoice.clientPhone) doc.text(invoice.clientPhone, margin, y + 16)
  if (invoice.clientAddress) doc.text(invoice.clientAddress, margin, y + 21)

  // QR Code
  try {
    const qrDataUrl = await QRCode.toDataURL(`https://invoker.app/verify/${invoice.invoiceNumber}`, { width: 80 })
    doc.addImage(qrDataUrl, 'PNG', pageW - margin - 30, y - 5, 30, 30)
    doc.setFontSize(8)
    doc.setTextColor(...LIGHT_TEXT)
    doc.text('Scan to verify', pageW - margin - 15, y + 28, { align: 'center' })
  } catch {}

  y = 95

  // Items table
  const tableBody = invoice.items.map(item => [
    item.description,
    item.quantity.toString(),
    formatCurrency(item.unitPrice, company.currency),
    formatCurrency(item.total, company.currency)
  ])

  autoTable(doc, {
    startY: y,
    head: [['Description', 'Qty', 'Unit Price', 'Total']],
    body: tableBody,
    theme: 'grid',
    headStyles: { fillColor: PRIMARY_COLOR, textColor: 255, fontStyle: 'bold' },
    bodyStyles: { fontSize: 10, textColor: DARK_TEXT },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { cellWidth: 20, halign: 'center' },
      2: { cellWidth: 35, halign: 'right' },
      3: { cellWidth: 35, halign: 'right' }
    },
    margin: { left: margin, right: margin },
    styles: { font: 'helvetica', fontSize: 10 }
  })

  const finalY = (doc as any).lastAutoTable?.finalY || y + 40
  y = finalY + 15

  // Totals
  const totalsX = pageW - margin - 70
  doc.setFontSize(10)
  doc.setTextColor(...LIGHT_TEXT)
  doc.text('Subtotal:', totalsX, y)
  doc.text(formatCurrency(invoice.subtotal, company.currency), pageW - margin, y, { align: 'right' })

  y += 6
  doc.text(`Tax (${invoice.taxRate}%):`, totalsX, y)
  doc.text(formatCurrency(invoice.taxAmount, company.currency), pageW - margin, y, { align: 'right' })

  if (invoice.discount > 0) {
    y += 6
    doc.text('Discount:', totalsX, y)
    doc.text(`-${formatCurrency(invoice.discount, company.currency)}`, pageW - margin, y, { align: 'right' })
  }

  y += 10
  doc.setFillColor(...PRIMARY_COLOR)
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.rect(totalsX - 5, y - 6, pageW - totalsX - margin + 5, 12, 'F')
  doc.text('TOTAL:', totalsX, y)
  doc.text(formatCurrency(invoice.total, company.currency), pageW - margin, y, { align: 'right' })

  // Payment info
  if (invoice.payments.length > 0) {
    y += 20
    doc.setTextColor(...DARK_TEXT)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('PAYMENT RECORDS', margin, y)

    const paymentBody = invoice.payments.map(p => [
      formatDate(p.paidAt),
      p.method.toUpperCase(),
      p.transactionId || '-',
      formatCurrency(p.amount, company.currency)
    ])

    autoTable(doc, {
      startY: y + 5,
      head: [['Date', 'Method', 'Transaction ID', 'Amount']],
      body: paymentBody,
      theme: 'plain',
      headStyles: { fillColor: [250, 246, 241], textColor: DARK_TEXT, fontStyle: 'bold' },
      bodyStyles: { fontSize: 9, textColor: LIGHT_TEXT },
      margin: { left: margin, right: margin }
    })
  }

  // Notes & Terms
  y = (doc as any).lastAutoTable?.finalY || y + 30
  if (invoice.notes) {
    y += 15
    doc.setTextColor(...DARK_TEXT)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.text('NOTES', margin, y)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...LIGHT_TEXT)
    const splitNotes = doc.splitTextToSize(invoice.notes, pageW - margin * 2)
    doc.text(splitNotes, margin, y + 6)
  }

  if (invoice.terms) {
    y += 20
    doc.setTextColor(...DARK_TEXT)
    doc.setFont('helvetica', 'bold')
    doc.text('TERMS & CONDITIONS', margin, y)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...LIGHT_TEXT)
    const splitTerms = doc.splitTextToSize(invoice.terms, pageW - margin * 2)
    doc.text(splitTerms, margin, y + 6)
  }

  // Footer
  doc.setFillColor(250, 246, 241)
  doc.rect(0, pageH - 15, pageW, 15, 'F')
  doc.setTextColor(...LIGHT_TEXT)
  doc.setFontSize(8)
  doc.text(`Generated by Invoker • ${company.name} • ${formatDate(new Date())}`, pageW / 2, pageH - 6, { align: 'center' })

  return doc.output('blob')
}

export async function generateCertificatePDF(cert: Certificate, company: Company): Promise<Blob> {
  const doc = new jsPDF('p', 'mm', 'a4')
  const pageW = doc.internal.pageSize.getWidth()
  const pageH = doc.internal.pageSize.getHeight()
  const margin = 25

  // Ornate border simulation
  if (cert.template === 'ornate') {
    doc.setDrawColor(212, 175, 55) // Gold
    doc.setLineWidth(2)
    doc.rect(margin, margin, pageW - margin * 2, pageH - margin * 2)
    doc.setLineWidth(0.5)
    doc.rect(margin + 3, margin + 3, pageW - margin * 2 - 6, pageH - margin * 2 - 6)
  } else if (cert.template === 'modern') {
    doc.setFillColor(...PRIMARY_COLOR)
    doc.rect(0, 0, pageW, 8, 'F')
    doc.rect(0, pageH - 8, pageW, 8, 'F')
  }

  let y = margin + 20

  // Header
  doc.setTextColor(...DARK_TEXT)
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text(company.name, pageW / 2, y, { align: 'center' })

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...LIGHT_TEXT)
  doc.text(company.address || '', pageW / 2, y + 6, { align: 'center' })

  y += 25

  // Certificate title
  doc.setFontSize(32)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...PRIMARY_COLOR)
  const title = cert.type === 'medical' ? 'MEDICAL CERTIFICATE'
    : cert.type === 'experience' ? 'EXPERIENCE CERTIFICATE'
    : cert.type === 'completion' ? 'CERTIFICATE OF COMPLETION'
    : 'CERTIFICATE'
  doc.text(title, pageW / 2, y, { align: 'center' })

  y += 20

  // Certificate number
  doc.setFontSize(10)
  doc.setTextColor(...LIGHT_TEXT)
  doc.setFont('helvetica', 'normal')
  doc.text(`Certificate No: ${cert.certificateNumber}`, pageW / 2, y, { align: 'center' })

  y += 25

  // Recipient
  doc.setFontSize(12)
  doc.setTextColor(...DARK_TEXT)
  doc.text('This is to certify that', pageW / 2, y, { align: 'center' })

  y += 12
  doc.setFontSize(24)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...PRIMARY_COLOR)
  doc.text(cert.recipientName, pageW / 2, y, { align: 'center' })

  if (cert.recipientDetails) {
    y += 8
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...LIGHT_TEXT)
    doc.text(cert.recipientDetails, pageW / 2, y, { align: 'center' })
  }

  y += 20

  // Body text
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...DARK_TEXT)
  const bodyLines = doc.splitTextToSize(cert.bodyText, pageW - margin * 4)
  doc.text(bodyLines, pageW / 2, y, { align: 'center' })

  y += bodyLines.length * 6 + 20

  // Issue date
  doc.setFontSize(10)
  doc.setTextColor(...LIGHT_TEXT)
  doc.text(`Issued on: ${formatDate(cert.issuedDate)}`, pageW / 2, y, { align: 'center' })

  if (cert.expiryDate) {
    y += 6
    doc.text(`Valid until: ${formatDate(cert.expiryDate)}`, pageW / 2, y, { align: 'center' })
  }

  // Signature area
  y = pageH - margin - 40
  if (cert.doctorName) {
    doc.setFontSize(11)
    doc.setTextColor(...DARK_TEXT)
    doc.setFont('helvetica', 'bold')
    doc.text(cert.doctorName, margin, y)

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...LIGHT_TEXT)
    doc.text(cert.doctorTitle || '', margin, y + 5)
    doc.text(`License: ${cert.doctorLicense || 'N/A'}`, margin, y + 10)

    // Signature line
    doc.setDrawColor(...LIGHT_TEXT)
    doc.setLineWidth(0.3)
    doc.line(margin, y + 15, margin + 60, y + 15)
    doc.setFontSize(8)
    doc.text('Authorized Signature', margin, y + 20)
  }

  // QR Code
  try {
    const qrDataUrl = await QRCode.toDataURL(`https://invoker.app/verify/cert/${cert.certificateNumber}`, { width: 80 })
    doc.addImage(qrDataUrl, 'PNG', pageW - margin - 30, y - 10, 30, 30)
    doc.setFontSize(8)
    doc.setTextColor(...LIGHT_TEXT)
    doc.text('Verify Online', pageW - margin - 15, y + 24, { align: 'center' })
  } catch {}

  // Footer
  doc.setFontSize(8)
  doc.setTextColor(...LIGHT_TEXT)
  doc.text(`This certificate was generated by Invoker on behalf of ${company.name}`, pageW / 2, pageH - margin - 5, { align: 'center' })

  return doc.output('blob')
}

export async function generateReportPDF(report: Report, company: Company): Promise<Blob> {
  const doc = new jsPDF('p', 'mm', 'a4')
  const pageW = doc.internal.pageSize.getWidth()
  const margin = 20
  let y = margin

  // Header
  doc.setFillColor(...PRIMARY_COLOR)
  doc.rect(0, 0, pageW, 35, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text(report.title, margin, y + 10)

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text(`${company.name} • ${formatDate(report.createdAt)}`, margin, y + 18)
  doc.text(`Report #${report.reportNumber}`, margin, y + 24)

  y = 45

  // Summary
  if (report.summary) {
    doc.setFillColor(250, 246, 241)
    doc.roundedRect(margin, y, pageW - margin * 2, 25, 3, 3, 'F')
    doc.setTextColor(...DARK_TEXT)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.text('Executive Summary', margin + 5, y + 8)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...LIGHT_TEXT)
    const summaryLines = doc.splitTextToSize(report.summary, pageW - margin * 2 - 10)
    doc.text(summaryLines, margin + 5, y + 14)
    y += 30
  }

  // Metrics
  if (Object.keys(report.metrics).length > 0) {
    doc.setFontSize(12)
    doc.setTextColor(...DARK_TEXT)
    doc.setFont('helvetica', 'bold')
    doc.text('Key Metrics', margin, y)
    y += 8

    const metricsPerRow = 3
    const metricWidth = (pageW - margin * 2) / metricsPerRow
    let metricX = margin
    let metricCount = 0

    for (const [key, value] of Object.entries(report.metrics)) {
      doc.setFillColor(250, 246, 241)
      doc.roundedRect(metricX, y, metricWidth - 5, 20, 2, 2, 'F')
      doc.setFontSize(14)
      doc.setTextColor(...PRIMARY_COLOR)
      doc.setFont('helvetica', 'bold')
      doc.text(value.toLocaleString(), metricX + 5, y + 10)
      doc.setFontSize(8)
      doc.setTextColor(...LIGHT_TEXT)
      doc.setFont('helvetica', 'normal')
      doc.text(key.replace(/_/g, ' ').toUpperCase(), metricX + 5, y + 16)

      metricX += metricWidth
      metricCount++
      if (metricCount % metricsPerRow === 0) {
        metricX = margin
        y += 25
      }
    }
    if (metricCount % metricsPerRow !== 0) y += 25
  }

  y += 10

  // Sections
  for (const section of report.sections) {
    if (y > 250) {
      doc.addPage()
      y = margin
    }

    doc.setFontSize(13)
    doc.setTextColor(...DARK_TEXT)
    doc.setFont('helvetica', 'bold')
    doc.text(section.heading, margin, y)
    y += 8

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...LIGHT_TEXT)

    if (section.type === 'text') {
      const lines = doc.splitTextToSize(section.content, pageW - margin * 2)
      doc.text(lines, margin, y)
      y += lines.length * 5 + 10
    } else if (section.type === 'table' && section.data) {
      const headers = Object.keys(section.data[0] || {})
      const rows = (section.data as any[]).map(row => headers.map(h => String(row[h] || '-')))
      autoTable(doc, {
        startY: y,
        head: [headers.map(h => h.replace(/_/g, ' ').toUpperCase())],
        body: rows,
        theme: 'striped',
        headStyles: { fillColor: PRIMARY_COLOR, textColor: 255 },
        margin: { left: margin, right: margin },
        styles: { fontSize: 9 }
      })
      y = (doc as any).lastAutoTable?.finalY + 10 || y + 40
    }
  }

  // Footer
  const pageCount = doc.internal.pages.length
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFillColor(250, 246, 241)
    doc.rect(0, pageH - 12, pageW, 12, 'F')
    doc.setTextColor(...LIGHT_TEXT)
    doc.setFontSize(8)
    doc.text(`${company.name} • Page ${i} of ${pageCount}`, pageW / 2, pageH - 5, { align: 'center' })
  }

  return doc.output('blob')
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
