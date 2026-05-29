import { Controller, Post, Body, Get, Query, UseGuards, Request } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { SyncService } from './sync.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'

@ApiTags('Sync')
@Controller('sync')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SyncController {
  constructor(private sync: SyncService) {}

  @Get('changes')
  @ApiOperation({ summary: 'Get changes since timestamp' })
  async changes(
    @Request() req,
    @Query('since') since: string,
    @Query('types') types: string = 'all'
  ) {
    const entityTypes = types.split(',')
    const sinceDate = new Date(since)
    const data = await this.sync.getChangesSince(req.user.companyId, sinceDate, entityTypes)
    return { since: sinceDate, data, serverTime: new Date().toISOString() }
  }

  @Post('resolve')
  @ApiOperation({ summary: 'Resolve sync conflict' })
  async resolve(@Body() body: { entityType: string; local: any; remote: any }) {
    return this.sync.resolveConflict(body.entityType, body.local, body.remote)
  }
}
