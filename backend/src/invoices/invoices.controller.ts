import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { InvoicesService } from './invoices.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'

@ApiTags('Invoices')
@Controller('invoices')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class InvoicesController {
  constructor(private service: InvoicesService) {}

  @Get()
  @ApiOperation({ summary: 'List all invoices for company' })
  async findAll(@Request() req, @Query('status') status?: string) {
    return this.service.findAll(req.user.companyId, req.user)
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get invoice statistics' })
  async stats(@Request() req) {
    return this.service.getStats(req.user.companyId)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get invoice by ID' })
  async findOne(@Param('id') id: string, @Request() req) {
    return this.service.findOne(id, req.user)
  }

  @Post()
  @ApiOperation({ summary: 'Create new invoice' })
  async create(@Body() data: any, @Request() req) {
    return this.service.create(data, req.user)
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update invoice' })
  async update(@Param('id') id: string, @Body() data: any, @Request() req) {
    return this.service.update(id, data, req.user)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete invoice' })
  async delete(@Param('id') id: string, @Request() req) {
    return this.service.delete(id, req.user)
  }

  @Post(':id/payments')
  @ApiOperation({ summary: 'Record payment for invoice' })
  async payment(@Param('id') id: string, @Body() data: any, @Request() req) {
    return this.service.recordPayment(id, data, req.user)
  }
}
