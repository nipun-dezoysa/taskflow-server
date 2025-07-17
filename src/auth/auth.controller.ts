import { Body, Controller, Get, HttpCode, HttpStatus, Post, Request } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { AuthService } from './auth.service';
import { AuthPayloadDto } from './dto/auth.dto';
import { Employee } from './decorator/employee.decorator';
import { GetUser } from './decorator/user.decorator';
import { AuthUser } from './types/auth-user';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() authPayload: RegisterDto) {
    return this.authService.register(authPayload);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() authPayload: AuthPayloadDto) {
    return this.authService.login(authPayload);
  }

  @Employee()
  @Get('profile')
  getProfile(@GetUser() user: AuthUser) {
    return user;
  }
}
