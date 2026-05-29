import {
  WebSocketGateway, WebSocketServer, SubscribeMessage,
  OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit
} from '@nestjs/websockets'
import { Server, Socket } from 'socket.io'
import { Logger, UseGuards } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { ConfigService } from '@nestjs/config'

interface SyncPayload {
  entityType: 'invoice' | 'certificate' | 'report'
  action: 'create' | 'update' | 'delete'
  data: any
  timestamp: string
  clientId: string
}

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: 'sync',
  pingInterval: 30000,
  pingTimeout: 10000,
})
export class WebsocketGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server
  private logger = new Logger('WebSocket')
  private clients = new Map<string, { socket: Socket; companyId?: string; userId?: string }>()
  private heartbeatInterval: NodeJS.Timeout

  constructor(private jwt: JwtService, private config: ConfigService) {}

  afterInit() {
    this.logger.log('WebSocket Gateway initialized')
    // Heartbeat check every 30s
    this.heartbeatInterval = setInterval(() => {
      this.clients.forEach((client, id) => {
        if (!client.socket.connected) {
          this.clients.delete(id)
          this.logger.log(`Client ${id} removed (heartbeat timeout)`)
        }
      })
    }, 30000)
  }

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token || client.handshake.query.token as string
      if (!token) {
        client.disconnect()
        return
      }
      const payload = this.jwt.verify(token, { secret: this.config.get('JWT_SECRET') })
      this.clients.set(client.id, { socket: client, companyId: payload.companyId, userId: payload.sub })
      client.join(`company:${payload.companyId}`)
      this.logger.log(`Client connected: ${client.id} (user: ${payload.sub}, company: ${payload.companyId})`)
      client.emit('connected', { status: 'online', clientId: client.id, timestamp: new Date().toISOString() })
    } catch (err) {
      this.logger.warn(`Invalid token from ${client.id}`)
      client.disconnect()
    }
  }

  handleDisconnect(client: Socket) {
    this.clients.delete(client.id)
    this.logger.log(`Client disconnected: ${client.id}`)
  }

  @SubscribeMessage('sync')
  handleSync(client: Socket, payload: SyncPayload) {
    const clientData = this.clients.get(client.id)
    if (!clientData || !clientData.companyId) return

    // Broadcast to all company members except sender
    this.server.to(`company:${clientData.companyId}`).except(client.id).emit('sync', {
      ...payload,
      serverTimestamp: new Date().toISOString(),
    })

    this.logger.debug(`Sync broadcast: ${payload.action} ${payload.entityType} to company ${clientData.companyId}`)
    return { status: 'acknowledged', timestamp: new Date().toISOString() }
  }

  @SubscribeMessage('heartbeat')
  handleHeartbeat(client: Socket) {
    client.emit('heartbeat', { timestamp: new Date().toISOString(), clients: this.clients.size })
  }

  @SubscribeMessage('request_sync')
  async handleRequestSync(client: Socket, data: { lastSyncAt: string; entityTypes: string[] }) {
    const clientData = this.clients.get(client.id)
    if (!clientData?.companyId) return { error: 'Not authenticated' }

    // In production, fetch from database since lastSyncAt
    return {
      status: 'sync_data',
      companyId: clientData.companyId,
      timestamp: new Date().toISOString(),
      // Data would be fetched from DB here
    }
  }

  // Server-side method to broadcast to a company
  broadcastToCompany(companyId: string, event: string, data: any) {
    this.server.to(`company:${companyId}`).emit(event, data)
  }

  getOnlineUsers(companyId: string): string[] {
    const sockets = Array.from(this.clients.values())
      .filter(c => c.companyId === companyId)
      .map(c => c.userId!)
    return [...new Set(sockets)]
  }
}
