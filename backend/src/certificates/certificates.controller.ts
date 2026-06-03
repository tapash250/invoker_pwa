import { Controller, Get, Post, Patch, Delete, Body, Param, Request, UseGuards } from '@nestjs/common'
import { Request as ExpressRequest } from 'express'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { CertificatesService } from './certificates.service'

@Controller('certificates')
@UseGuards(JwtAuthGuard)
export class CertificatesController {
  constructor(private service: CertificatesService) {}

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
}
