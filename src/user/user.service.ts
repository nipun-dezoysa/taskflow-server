import { Injectable, NotFoundException } from '@nestjs/common';
import { UserStatus } from '@prisma/client';
import { DatabaseService } from 'src/database/database.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {
  constructor(private readonly databaseService: DatabaseService) {}

  private getUserSelectFields() {
    return {
      id: true,
      email: true,
      fname: true,
      lname: true,
      role: true,
    };
  }

  private getTaskIncludeQuery() {
    return {
      assignee: {
        select: this.getUserSelectFields(),
      },
      creator: {
        select: this.getUserSelectFields(),
      },
      deadlines: {
        orderBy: { createdAt: 'desc' as const },
      },
    };
  }

  async getUserDetails(email: string) {
    const user = await this.databaseService.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        fname: true,
        lname: true,
        role: true,
      },
    });
    return {
      user,
      message: 'User details retrieved successfully',
    };
  }

  async getUserById(userId: number) {
    const user = await this.databaseService.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fname: true,
        lname: true,
        role: true,
        createdAt: true,
        lastLogin: true,
        status: true,
      },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const createdTasks = await this.databaseService.task.findMany({
      where: { creatorId: userId },
      include: this.getTaskIncludeQuery(),
    });
    const assignedTasks = await this.databaseService.task.findMany({
      where: { assigneeId: userId },
      include: this.getTaskIncludeQuery(),
    });
    return {
      user,
      createdTasks,
      assignedTasks,
      message: 'User details retrieved successfully',
    };
  }

  async getUsers() {
    const users = await this.databaseService.user.findMany({
      select: {
        id: true,
        email: true,
        fname: true,
        lname: true,
        role: true,
      },
    });
    return {
      users,
      message: 'Users retrieved successfully',
    };
  }

  async getAllUsersWithDetails() {
    const users = await this.databaseService.user.findMany({
      select: {
        id: true,
        email: true,
        fname: true,
        lname: true,
        role: true,
        createdAt: true,
        lastLogin: true,
        status: true,
      },
    });
    return {
      users,
      message: 'All users retrieved successfully',
    };
  }

  async markUserAsActiveOrInactive(userId: number, status: UserStatus) {
    const user = await this.databaseService.user.update({
      where: { id: userId },
      data: { status },
    });

    return {
      message: `User marked as ${status} successfully`,
    };
  }

  async updateUser(userId: number, updateUserDto: UpdateUserDto) {
    const user = await this.databaseService.user.update({
      where: { id: userId },
      data: {
        fname: updateUserDto.fname,
        lname: updateUserDto.lname,
        email: updateUserDto.email,
      },
      select: {
        id: true,
        email: true,
        fname: true,
        lname: true,
        role: true,
      },
    });

    return {
      user,
      message: 'User updated successfully',
    };
  }
}
