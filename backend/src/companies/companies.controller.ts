import { Controller, Get, Patch, Post, Body, Param, Request, UseGuards } from '@nestjs/common'
import { Request as ExpressRequest } from 'express'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { CompaniesService } from './companies.service'

@Controller('companies')
@UseGuards(JwtAuthGuard)
export class CompaniesController {
  constructor(private service: CompaniesService) {}

  @Get('me')
  async me(@Request() req: ExpressRequest) {
    return this.service.findOne((req.user as any).companyId)
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() data: any, @Request() req: ExpressRequest) {
    return this.service.update(id, data, (req.user as any).companyId)
  }

  @Post(':id/branches')
  async createBranch(@Param('id') id: string, @Body() data: any, @Request() req: ExpressRequest) {
    return this.service.createBranch(id, data, (req.user as any).companyId)
  }

  @Get(':id/settings')
  async getSettings(@Param('id') id: string, @Request() req: ExpressRequest) {
    return this.service.getSettings(id, (req.user as any).companyId)
  }

  @Patch(':id/settings')
  async updateSettings(@Param('id') id: string, @Body() data: any, @Request() req: ExpressRequest) {
    return this.service.updateSettings(id, data, (req.user as any).companyId)
  }
}
