import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { DatabaseService } from 'src/database/database.service';
import * as bcrypt from 'bcrypt';
import { AuthPayloadDto } from './dto/auth.dto';
import { JwtService } from '@nestjs/jwt';
import { AuthUser } from './types/auth-user';
import { UserStatus } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    try {
      const { email, password, fname, lname } = registerDto;

      const existingUser = await this.databaseService.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }

      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      const user = await this.databaseService.user.create({
        data: {
          email,
          password: hashedPassword,
          fname,
          lname,
        },
      });

      return {
        message: 'User registered successfully',
      };
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException('Registration failed');
    }
  }

  async login(authPayload: AuthPayloadDto) {
    try {
      const { email, password } = authPayload;

      const user = await this.databaseService.user.findUnique({
        where: { email },
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      if(user.status == UserStatus.SUSPENDED ) {
        throw new UnauthorizedException('User is suspended');
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid email or password');
      }

      const { password: _, ...userWithoutPassword } = user;

      const payload = { sub: user.id, email: user.email };
      const accessToken = this.jwtService.sign(payload);

      await this.databaseService.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() },
      });

      return {
        user: userWithoutPassword,
        accessToken,
        message: 'Login successful.',
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new InternalServerErrorException('Login failed');
    }
  }

  async validateUser(userId: number): Promise<AuthUser | null> {
    return await this.databaseService.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, fname: true, lname: true, role: true },
    });
  }
}
