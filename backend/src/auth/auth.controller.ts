import { Controller, Post, Body, UseGuards, Request, Get } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { AuthService } from './auth.service'
import { LocalAuthGuard } from './local-auth.guard'
import { JwtAuthGuard } from './jwt-auth.guard'

class LoginDto {
  email: string
  password: string
}

class RegisterDto {
  email: string
  password: string
  name: string
  companyName: string
}

class RefreshDto {
  refreshToken: string
}

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('login')
  @UseGuards(LocalAuthGuard)
  @ApiOperation({ summary: 'Login with email and password' })
  async login(@Request() req) {
    return this.auth.login(req.user)
  }

  @Post('register')
  @ApiOperation({ summary: 'Register new company and admin user' })
  async register(@Body() data: RegisterDto) {
    return this.auth.register(data)
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh access token' })
  async refresh(@Body() data: RefreshDto) {
    return this.auth.refresh(data.refreshToken)
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout and invalidate tokens' })
  async logout(@Request() req) {
    return this.auth.logout(req.user.sub)
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  async me(@Request() req) {
    return req.user
  }
}
