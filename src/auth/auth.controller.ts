import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { AuthService } from './auth.service';
import { AuthPayloadDto } from './dto/auth.dto';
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
}
