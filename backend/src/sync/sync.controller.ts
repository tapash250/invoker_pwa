import { Controller, Post, Get, Body, Query, Request, UseGuards } from '@nestjs/common'
import { Request as ExpressRequest } from 'express'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { SyncService } from './sync.service'

@Controller('sync')
@UseGuards(JwtAuthGuard)
export class SyncController {
  constructor(private service: SyncService) {}

  @Post()
  async sync(@Body() data: any, @Request() req: ExpressRequest) {
    return this.service.getChangesSince(
      (req.user as any).companyId,
      new Date(data.since),
      data.entityTypes || ['all']
    )
  }

  @Get('status')
  async status(@Request() req: ExpressRequest) {
    return this.service.getChangesSince(
      (req.user as any).companyId,
      new Date(Date.now() - 24 * 60 * 60 * 1000),
      ['all']
    )
  }
}
