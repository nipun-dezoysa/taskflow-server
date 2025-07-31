import { Injectable } from '@nestjs/common';
import { Role, TaskStatus } from '@prisma/client';
import { AuthUser } from 'src/auth/types/auth-user';
import { DatabaseService } from 'src/database/database.service';

@Injectable()
export class DashboardService {
  constructor(private readonly databaseService: DatabaseService) {}

  async getDashboardData(user: AuthUser) {
    const userId = user.id;
    const assignedTasksCount = await this.databaseService.task.count({
      where: { assigneeId: userId },
    });
    const completedTasksCount = await this.databaseService.task.count({
      where: { assigneeId: userId, status: TaskStatus.COMPLETED },
    });
    const pendingTasksCount = await this.databaseService.task.count({
      where: { assigneeId: userId, status: TaskStatus.PENDING },
    });
    const inProgressTasksCount = await this.databaseService.task.count({
      where: { assigneeId: userId, status: TaskStatus.IN_PROGRESS },
    });
    const overdueTasksCount = await this.databaseService.task.count({
      where: {
        assigneeId: userId,
        deadlines: {
          some: {
            dueDate: {
              lt: new Date(),
            },
          },
        },
      },
    });

    var teamCount = 0;
    if (user.role == Role.MANAGER) {
      teamCount = await this.databaseService.user.count();
    }

    return {
      assignedTasksCount,
      completedTasksCount,
      pendingTasksCount,
      inProgressTasksCount,
      overdueTasksCount,
      teamCount,
    };
  }
}
