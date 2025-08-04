import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { Employee } from 'src/auth/decorator/employee.decorator';
import { GetUser } from 'src/auth/decorator/user.decorator';
import { AuthUser } from 'src/auth/types/auth-user';
import { UserService } from './user.service';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Manager } from 'src/auth/decorator/manager.decorator';
import { UserStatusDto } from './dto/status.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Employee()
@ApiBearerAuth('access-token')
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  getUser(@GetUser() user: AuthUser) {
    return this.userService.getUserDetails(user.email);
  }

  @Get('all')
  getAllUsers() {
    return this.userService.getUsers();
  }

  @Manager()
  @Get('details')
  getAllUsersWithDetails() {
    return this.userService.getAllUsersWithDetails();
  }

  @Manager()
  @Get(':id')
  getUserById(@Param('id') userId: number) {
    return this.userService.getUserById(userId);
  }

  @Put()
  updateUser(@GetUser() user: AuthUser, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.updateUser(user.id, updateUserDto);
  }

  @Manager()
  @Put(':id/status')
  markUserStatus(
    @Body() userStatusDto: UserStatusDto,
    @Param('id') userId: number,
  ) {
    return this.userService.markUserAsActiveOrInactive(
      userId,
      userStatusDto.status,
    );
  }
}
