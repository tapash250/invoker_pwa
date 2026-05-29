import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { WebsocketGateway } from '../websocket/websocket.gateway'

@Injectable()
export class SyncService {
  constructor(private prisma: PrismaService, private ws: WebsocketGateway) {}

  async getChangesSince(companyId: string, since: Date, entityTypes: string[]) {
    const result: Record<string, any[]> = {}

    if (entityTypes.includes('invoice') || entityTypes.includes('all')) {
      result.invoices = await this.prisma.invoice.findMany({
        where: { companyId, updatedAt: { gt: since } },
        orderBy: { updatedAt: 'asc' }
      })
    }

    if (entityTypes.includes('certificate') || entityTypes.includes('all')) {
      result.certificates = await this.prisma.certificate.findMany({
        where: { companyId, updatedAt: { gt: since } },
        orderBy: { updatedAt: 'asc' }
      })
    }

    if (entityTypes.includes('report') || entityTypes.includes('all')) {
      result.reports = await this.prisma.report.findMany({
        where: { companyId, updatedAt: { gt: since } },
        orderBy: { updatedAt: 'asc' }
      })
    }

    return result
  }

  async resolveConflict(entityType: string, local: any, remote: any) {
    // Last-write-wins with timestamp check
    const localTime = new Date(local.updatedAt).getTime()
    const remoteTime = new Date(remote.updatedAt).getTime()
    return remoteTime > localTime ? remote : local
  }

  async broadcastEntityUpdate(companyId: string, entityType: string, data: any) {
    this.ws.broadcastToCompany(companyId, 'entity_updated', {
      entityType,
      data,
      timestamp: new Date().toISOString(),
    })
  }
}
