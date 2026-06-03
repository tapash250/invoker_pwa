import { Controller, Post, Get, Body, Request, UseGuards } from '@nestjs/common'
import { Request as ExpressRequest } from 'express'
import { AuthService } from './auth.service'
import { LocalAuthGuard } from './local-auth.guard'
import { JwtAuthGuard } from './jwt-auth.guard'

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Request() req: ExpressRequest) {
    return this.authService.login(req.user as any)
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(@Request() req: ExpressRequest) {
    const token = req.headers.authorization?.replace('Bearer ', '')
    return this.authService.logout(token || '')
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@Request() req: ExpressRequest) {
    return req.user
  }
}
