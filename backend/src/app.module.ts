import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AuthModule } from './auth/auth.module'
import { CompaniesModule } from './companies/companies.module'
import { InvoicesModule } from './invoices/invoices.module'
import { CertificatesModule } from './certificates/certificates.module'
import { ReportsModule } from './reports/reports.module'
import { DocumentsModule } from './documents/documents.module'
import { SyncModule } from './sync/sync.module'
import { PrismaModule } from './prisma/prisma.module'
import { WebsocketModule } from './websocket/websocket.module'
import { EmailModule } from './email/email.module'
import { StorageModule } from './storage/storage.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    CompaniesModule,
    InvoicesModule,
    CertificatesModule,
    ReportsModule,
    DocumentsModule,
    SyncModule,
    WebsocketModule,
    EmailModule,
    StorageModule,
  ],
})
export class AppModule {}
