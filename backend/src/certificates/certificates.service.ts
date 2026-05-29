import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { DocumentsService } from '../documents/documents.service'

@Injectable()
export class CertificatesService {
  constructor(private prisma: PrismaService, private docs: DocumentsService) {}

  async findAll(companyId: string, user: any) {
    const where: any = { companyId }
    if (user.role === 'STAFF') where.createdBy = user.userId
    return this.prisma.certificate.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { creator: { select: { name: true } }, branch: { select: { name: true } } }
    })
  }

  async findOne(id: string, user: any) {
    const cert = await this.prisma.certificate.findUnique({
      where: { id },
      include: { creator: { select: { name: true } }, company: true, branch: { select: { name: true } } }
    })
    if (!cert) throw new NotFoundException('Certificate not found')
    if (cert.companyId !== user.companyId) throw new ForbiddenException()
    return cert
  }

  async create(data: any, user: any) {
    const cert = await this.prisma.certificate.create({
      data: {
        ...data,
        companyId: user.companyId,
        branchId: data.branchId || user.branchId,
        createdBy: user.userId,
      },
      include: { company: true }
    })

    if (cert.status === 'ISSUED') {
      const pdfUrl = await this.docs.generateCertificatePDF(cert)
      await this.prisma.certificate.update({ where: { id: cert.id }, data: { pdfUrl } })
    }

    await this.prisma.activityLog.create({
      data: {
        userId: user.userId,
        companyId: user.companyId,
        action: 'certificate_created',
        entityType: 'CERTIFICATE',
        entityId: cert.id,
        metadata: { recipient: cert.recipientName, type: cert.type }
      }
    })

    return cert
  }

  async update(id: string, data: any, user: any) {
    const existing = await this.findOne(id, user)
    const cert = await this.prisma.certificate.update({
      where: { id },
      data: { ...data, updatedAt: new Date() },
      include: { company: true }
    })

    if (data.status === 'ISSUED' && !existing.pdfUrl) {
      const pdfUrl = await this.docs.generateCertificatePDF(cert)
      await this.prisma.certificate.update({ where: { id }, data: { pdfUrl } })
    }

    return cert
  }

  async delete(id: string, user: any) {
    await this.findOne(id, user)
    await this.prisma.certificate.delete({ where: { id } })
    return { success: true }
  }
}
