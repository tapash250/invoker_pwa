import { Controller, Get, Put, Post, Body, Param, UseGuards, Request } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { CompaniesService } from './companies.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'

@ApiTags('Companies')
@Controller('companies')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CompaniesController {
  constructor(private service: CompaniesService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current company' })
  async me(@Request() req) {
    return this.service.findById(req.user.companyId, req.user)
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update company' })
  async update(@Param('id') id: string, @Body() data: any, @Request() req) {
    return this.service.update(id, data, req.user)
  }

  @Post(':id/branches')
  @ApiOperation({ summary: 'Create branch' })
  async createBranch(@Param('id') id: string, @Body() data: any, @Request() req) {
    return this.service.createBranch(id, data, req.user)
  }

  @Get(':id/settings')
  @ApiOperation({ summary: 'Get company settings' })
  async getSettings(@Param('id') id: string, @Request() req) {
    return this.service.getSettings(id, req.user)
  }

  @Put(':id/settings')
  @ApiOperation({ summary: 'Update company settings' })
  async updateSettings(@Param('id') id: string, @Body() data: any, @Request() req) {
    return this.service.updateSettings(id, data, req.user)
  }
}
