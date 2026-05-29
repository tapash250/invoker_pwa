import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class CompaniesService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string, user: any) {
    const company = await this.prisma.company.findUnique({
      where: { id },
      include: {
        branches: true,
        users: { select: { id: true, name: true, email: true, role: true, isActive: true } },
        _count: { select: { invoices: true, certificates: true, reports: true } }
      }
    })
    if (!company) throw new NotFoundException('Company not found')
    if (company.id !== user.companyId && user.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException()
    }
    return company
  }

  async update(id: string, data: any, user: any) {
    await this.findById(id, user)
    return this.prisma.company.update({
      where: { id },
      data: { ...data, updatedAt: new Date() },
      include: { branches: true }
    })
  }

  async createBranch(companyId: string, data: any, user: any) {
    await this.findById(companyId, user)
    return this.prisma.branch.create({
      data: { companyId, ...data },
    })
  }

  async getSettings(companyId: string, user: any) {
    await this.findById(companyId, user)
    return this.prisma.companySetting.findUnique({
      where: { companyId },
    })
  }

  async updateSettings(companyId: string, data: any, user: any) {
    await this.findById(companyId, user)
    return this.prisma.companySetting.upsert({
      where: { companyId },
      create: { companyId, key: 'general', value: data },
      update: { value: data, updatedAt: new Date() },
    })
  }
}
