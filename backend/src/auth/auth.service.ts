import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { ConfigService } from '@nestjs/config'
import * as bcrypt from 'bcryptjs'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email }, include: { company: true } })
    if (!user) throw new UnauthorizedException('Invalid credentials')
    const valid = await bcrypt.compare(password, user.password)
    if (!valid) throw new UnauthorizedException('Invalid credentials')
    const { password: _, ...result } = user
    return result
  }

  async login(user: any) {
    const payload = { sub: user.id, email: user.email, role: user.role, companyId: user.companyId }
    const accessToken = this.jwt.sign(payload)
    const refreshToken = this.jwt.sign(payload, {
      secret: this.config.get('JWT_REFRESH_SECRET'),
      expiresIn: this.config.get('JWT_REFRESH_EXPIRATION', '7d'),
    })
    await this.prisma.refreshToken.create({
      data: { token: refreshToken, userId: user.id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }
    })
    return { accessToken, refreshToken, user }
  }

  async refresh(token: string) {
    const stored = await this.prisma.refreshToken.findUnique({ where: { token }, include: { user: { include: { company: true } } } })
    if (!stored || stored.expiresAt < new Date()) throw new UnauthorizedException('Invalid refresh token')
    const payload = { sub: stored.user.id, email: stored.user.email, role: stored.user.role, companyId: stored.user.companyId }
    const accessToken = this.jwt.sign(payload)
    return { accessToken, user: stored.user }
  }

  async register(data: { email: string; password: string; name: string; companyName: string }) {
    const existing = await this.prisma.user.findUnique({ where: { email: data.email } })
    if (existing) throw new BadRequestException('Email already registered')

    const company = await this.prisma.company.create({
      data: { name: data.companyName, slug: data.companyName.toLowerCase().replace(/\s+/g, '-') }
    })

    const branch = await this.prisma.branch.create({
      data: { companyId: company.id, name: 'Main Branch', isDefault: true }
    })

    const hashed = await bcrypt.hash(data.password, 12)
    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        password: hashed,
        name: data.name,
        role: 'ADMIN',
        companyId: company.id,
        branchId: branch.id,
        permissions: ['invoices:*', 'certificates:*', 'reports:*', 'payments:*', 'settings:*', 'users:*']
      },
      include: { company: true }
    })

    const { password: _, ...result } = user
    return this.login(result)
  }

  async logout(userId: string) {
    await this.prisma.refreshToken.deleteMany({ where: { userId } })
    return { success: true }
  }
}
