import { Module } from '@nestjs/common'
import { SyncService } from './sync.service'
import { SyncController } from './sync.controller'
import { WebsocketModule } from '../websocket/websocket.module'

@Module({
  imports: [WebsocketModule],
  providers: [SyncService],
  controllers: [SyncController],
})
export class SyncModule {}
