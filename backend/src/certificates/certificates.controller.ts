import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { CertificatesService } from './certificates.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'

@ApiTags('Certificates')
@Controller('certificates')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CertificatesController {
  constructor(private service: CertificatesService) {}

  @Get()
  @ApiOperation({ summary: 'List certificates' })
  async findAll(@Request() req) {
    return this.service.findAll(req.user.companyId, req.user)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get certificate by ID' })
  async findOne(@Param('id') id: string, @Request() req) {
    return this.service.findOne(id, req.user)
  }

  @Post()
  @ApiOperation({ summary: 'Create certificate' })
  async create(@Body() data: any, @Request() req) {
    return this.service.create(data, req.user)
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update certificate' })
  async update(@Param('id') id: string, @Body() data: any, @Request() req) {
    return this.service.update(id, data, req.user)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete certificate' })
  async delete(@Param('id') id: string, @Request() req) {
    return this.service.delete(id, req.user)
  }
}
