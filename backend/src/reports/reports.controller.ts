import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { ReportsService } from './reports.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'

@ApiTags('Reports')
@Controller('reports')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReportsController {
  constructor(private service: ReportsService) {}

  @Get()
  @ApiOperation({ summary: 'List reports' })
  async findAll(@Request() req) {
    return this.service.findAll(req.user.companyId, req.user)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get report by ID' })
  async findOne(@Param('id') id: string, @Request() req) {
    return this.service.findOne(id, req.user)
  }

  @Post()
  @ApiOperation({ summary: 'Create report' })
  async create(@Body() data: any, @Request() req) {
    return this.service.create(data, req.user)
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update report' })
  async update(@Param('id') id: string, @Body() data: any, @Request() req) {
    return this.service.update(id, data, req.user)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete report' })
  async delete(@Param('id') id: string, @Request() req) {
    return this.service.delete(id, req.user)
  }

  @Post('generate/financial')
  @ApiOperation({ summary: 'Auto-generate financial report' })
  async generateFinancial(@Request() req, @Query('start') start: string, @Query('end') end: string) {
    return this.service.generateFinancialReport(
      req.user.companyId,
      new Date(start),
      new Date(end)
    )
  }
}
