import { Controller, Get, Post, Patch, Delete, Body, Param, Query, Request, UseGuards } from '@nestjs/common'
import { Request as ExpressRequest } from 'express'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { ReportsService } from './reports.service'

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private service: ReportsService) {}

  @Get()
  async findAll(@Request() req: ExpressRequest) {
    return this.service.findAll((req.user as any).companyId)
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

  @Post('financial')
  async generateFinancial(@Request() req: ExpressRequest, @Query('start') start: string, @Query('end') end: string) {
    return this.service.generateFinancial((req.user as any).companyId, start, end)
  }
}
