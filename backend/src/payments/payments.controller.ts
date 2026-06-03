import { Controller, Get, Post, Body, Request, UseGuards } from '@nestjs/common'
import { Request as ExpressRequest } from 'express'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { PaymentsService } from './payments.service'

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private service: PaymentsService) {}

  @Get()
  async findAll(@Request() req: ExpressRequest) {
    return this.service.findAll((req.user as any).companyId)
  }

  @Get('stats')
  async stats(@Request() req: ExpressRequest) {
    return this.service.getStats((req.user as any).companyId)
  }

  @Post()
  async create(@Body() data: any, @Request() req: ExpressRequest) {
    return this.service.create(data, (req.user as any).companyId)
  }
}
