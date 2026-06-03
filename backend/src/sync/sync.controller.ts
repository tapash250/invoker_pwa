import { Controller, Post, Get, Body, Request, UseGuards } from '@nestjs/common'
import { Request as ExpressRequest } from 'express'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { SyncService } from './sync.service'

@Controller('sync')
@UseGuards(JwtAuthGuard)
export class SyncController {
  constructor(private service: SyncService) {}

  @Post()
  async sync(@Body() data: any, @Request() req: ExpressRequest) {
    return this.service.sync(data, (req.user as any).companyId)
  }

  @Get('status')
  async status(@Request() req: ExpressRequest) {
    return this.service.getStatus((req.user as any).companyId)
  }
}
