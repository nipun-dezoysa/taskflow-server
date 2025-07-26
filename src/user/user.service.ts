import { Injectable } from '@nestjs/common';
import { UserStatus } from '@prisma/client';
import { DatabaseService } from 'src/database/database.service';

@Injectable()
export class UserService {
  constructor(private readonly databaseService: DatabaseService) {}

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
      user,
      message: `User marked as ${status} successfully`,
    };
  }
}
