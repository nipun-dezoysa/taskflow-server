import {
  Body,
  Controller,
  Get,
  Post,
  Request,
} from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { AuthService } from './auth.service';
import { AuthPayloadDto } from './dto/auth.dto';
import { Manager } from './decorator/manager.decorator';
import { Employee } from './decorator/employee.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() authPayload: RegisterDto) {
    return this.authService.register(authPayload);
  }

  @Post('login')
  async login(@Body() authPayload: AuthPayloadDto) {
    return this.authService.login(authPayload);
  }

  @Employee()
  @Get('profile')
  getProfile(@Request() req) {
    return req.user;
  }
}
