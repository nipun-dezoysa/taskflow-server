import { Controller, Get } from '@nestjs/common';
import { Employee } from 'src/auth/decorator/employee.decorator';
import { GetUser } from 'src/auth/decorator/user.decorator';
import { AuthUser } from 'src/auth/types/auth-user';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Employee()
  @Get()
  getUser(@GetUser() user: AuthUser) {
    return this.userService.getUserDetails(user.email);
  }
}
