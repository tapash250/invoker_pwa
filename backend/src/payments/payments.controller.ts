import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { PaymentsService } from './payments.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'

@ApiTags('Payments')
@Controller('payments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PaymentsController {
  constructor(private payments: PaymentsService) {}

  @Post('cash')
  @ApiOperation({ summary: 'Record cash payment' })
  async cash(@Body() data: { invoiceId: string; amount: number; notes?: string }) {
    return this.payments.recordCashPayment(data.invoiceId, data.amount, data.notes)
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get payment statistics' })
  async stats(@Request() req) {
    return this.payments.getPaymentStats(req.user.companyId)
  }
}
