import { Controller, Get, Post, Patch, Delete, Body, Param, Query, Request, UseGuards } from '@nestjs/common'
import { Request as ExpressRequest } from 'express'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { InvoicesService } from './invoices.service'

@Controller('invoices')
@UseGuards(JwtAuthGuard)
export class InvoicesController {
  constructor(private service: InvoicesService) {}

  @Get()
  async findAll(@Request() req: ExpressRequest, @Query('status') status?: string) {
    return this.service.findAll((req.user as any).companyId, status)
  }

  @Get('stats')
  async stats(@Request() req: ExpressRequest) {
    return this.service.getStats((req.user as any).companyId)
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req: ExpressRequest) {
    return this.service.findOne(id, (req.user as any).companyId)
  }

  @Post()
  async create(@Body() data: any, @Request() req: ExpressRequest) {
    return this.service.create(data, (req.user as any).companyId, (req.user as any).id)
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() data: any, @Request() req: ExpressRequest) {
    return this.service.update(id, data, (req.user as any).companyId)
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @Request() req: ExpressRequest) {
    return this.service.delete(id, (req.user as any).companyId)
  }

  @Post(':id/payment')
  async payment(@Param('id') id: string, @Body() data: any, @Request() req: ExpressRequest) {
    return this.service.addPayment(id, data, (req.user as any).companyId)
  }
}
