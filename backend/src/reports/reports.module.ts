import { Module } from '@nestjs/common'
import { ReportsService } from './reports.service'
import { ReportsController } from './reports.controller'
import { DocumentsModule } from '../documents/documents.module'

@Module({
  imports: [DocumentsModule],
  providers: [ReportsService],
  controllers: [ReportsController],
})
export class ReportsModule {}
