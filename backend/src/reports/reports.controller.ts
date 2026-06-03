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
    return this.service.findAll((req.user as any).companyId, req.user)
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req: ExpressRequest) {
    return this.service.findOne(id, req.user)
  }

  @Post()
  async create(@Body() data: any, @Request() req: ExpressRequest) {
    return this.service.create(data, req.user)
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() data: any, @Request() req: ExpressRequest) {
    return this.service.update(id, data, req.user)
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @Request() req: ExpressRequest) {
    return this.service.delete(id, req.user)
  }

  @Post('financial')
  async generateFinancial(@Request() req: ExpressRequest, @Query('start') start: string, @Query('end') end: string) {
    return this.service.generateFinancialReport((req.user as any).companyId, new Date(start), new Date(end))
  }
}
