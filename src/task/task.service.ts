import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { TaskDto } from './dto/task.dto';
import { DeadlineDto } from './dto/deadline.dto';
import { StatusDto } from './dto/status.dto';
import { TaskStatus } from '@prisma/client';
import { EmailService } from '../email/email.service';
import { UserService } from '../user/user.service';
import { taskAllocatedEmail } from 'src/email/templates/TaskAllocatedEmail';

@Injectable()
export class TaskService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly emailService: EmailService,
    private readonly userService: UserService,
  ) {}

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

  async createTask(userId: number, taskData: TaskDto) {
    try {
      const task = await this.databaseService.task.create({
        data: {
          title: taskData.title,
          description: taskData.description,
          assigneeId: taskData.assigneeId,
          creatorId: userId,
          priority: taskData.priority,
        },
      });

      if (taskData.dueDate) {
        await this.createDeadlineForTask(task.id, taskData.dueDate);
      }

      if (taskData.assigneeId) {
        const assignee = await this.databaseService.user.findUnique({
          where: { id: taskData.assigneeId },
        });
        if (assignee && assignee.email) {
          await this.emailService.sendTaskAllocatedEmail(
            assignee.email,
            taskAllocatedEmail(
              assignee.fname,
              taskData.title,
              taskData.description ?? '',
              taskData.dueDate,
            ),
          );
        }
      }

      return await this.getTaskById(task.id);
    } catch (error) {
      if (error.code === 'P2003') {
        throw new BadRequestException('Invalid assignee or creator ID');
      }
      throw new InternalServerErrorException(
        'Unexpected server error occurred',
      );
    }
  }

  async getTaskById(taskId: number) {
    try {
      const task = await this.databaseService.task.findUnique({
        where: { id: taskId },
        include: this.getTaskIncludeQuery(),
      });
      if (!task) {
        throw new NotFoundException(`Task with ID ${taskId} not found`);
      }
      return task;
    } catch (error) {
      throw new InternalServerErrorException(
        'Unexpected server error occurred',
      );
    }
  }

  async updateTask(userId: number, taskId: number, taskData: TaskDto) {
    try {
      const existingTask = await this.databaseService.task.findUnique({
        where: { id: taskId },
        select: { id: true, creatorId: true },
      });

      if (!existingTask) {
        throw new NotFoundException(`Task with ID ${taskId} not found`);
      }

      if (existingTask.creatorId !== userId) {
        throw new UnauthorizedException(
          `You do not have permission to update this task`,
        );
      }

      const task = await this.databaseService.task.update({
        where: { id: taskId },
        data: {
          title: taskData.title,
          description: taskData.description,
          assigneeId: taskData.assigneeId,
          priority: taskData.priority,
        },
        include: this.getTaskIncludeQuery(),
      });
      return { task, message: 'Task updated successfully' };
    } catch (error) {
      if (error.code === 'P2003') {
        throw new BadRequestException('Invalid assignee ID');
      }
      throw new InternalServerErrorException(
        'Unexpected server error occurred',
      );
    }
  }

  async deleteTask(userId: number, taskId: number) {
    try {
      const existingTask = await this.databaseService.task.findUnique({
        where: { id: taskId },
        select: { id: true, creatorId: true },
      });

      if (!existingTask) {
        throw new NotFoundException(`Task with ID ${taskId} not found`);
      }

      if (existingTask.creatorId !== userId) {
        throw new UnauthorizedException(
          `You do not have permission to delete this task`,
        );
      }

      await this.databaseService.task.delete({
        where: { id: taskId },
      });

      return {
        message: 'Task deleted successfully',
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Unexpected server error occurred',
      );
    }
  }

  async addDeadline(userId: number, taskId: number, deadline: DeadlineDto) {
    try {
      const task = await this.databaseService.task.findUnique({
        where: { id: taskId },
        select: { id: true, creatorId: true },
      });

      if (!task) {
        throw new NotFoundException(`Task with ID ${taskId} not found`);
      }

      if (task.creatorId !== userId) {
        throw new UnauthorizedException(
          `You do not have permission to add a deadline to this task`,
        );
      }

      return await this.createDeadlineForTask(taskId, deadline.dueDate);
    } catch (error) {
      throw new InternalServerErrorException(
        'Unexpected server error occurred',
      );
    }
  }

  private async createDeadlineForTask(taskId: number, dueDate: string | Date) {
    try {
      const deadlineDate = new Date(dueDate);
      const currentDate = new Date();

      if (deadlineDate <= currentDate) {
        throw new BadRequestException(
          'Deadline must be set for a future date and time',
        );
      }

      return await this.databaseService.deadline.create({
        data: {
          taskId,
          dueDate: deadlineDate,
        },
      });
    } catch (error) {
      console.error('Error creating deadline:', error);
      return null;
    }
  }

  async getUserAssignedTasks(userId: number) {
    try {
      const tasks = await this.databaseService.task.findMany({
        where: { assigneeId: userId },
        include: this.getTaskIncludeQuery(),
      });

      return {
        tasks: tasks,
        message: 'Assigned tasks retrieved successfully',
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Unexpected server error occurred while fetching assigned tasks',
      );
    }
  }

  async getAllTasks() {
    try {
      const tasks = await this.databaseService.task.findMany({
        include: this.getTaskIncludeQuery(),
        orderBy: { updatedAt: 'desc' },
      });

      return {
        tasks,
        message: 'All tasks retrieved successfully',
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Unexpected server error occurred while fetching all tasks',
      );
    }
  }

  async getUserCreatedTasks(userId: number) {
    try {
      const tasks = await this.databaseService.task.findMany({
        where: { creatorId: userId },
        include: this.getTaskIncludeQuery(),
        orderBy: { createdAt: 'desc' },
      });

      return {
        tasks,
        message: 'Created tasks retrieved successfully',
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Unexpected server error occurred while fetching created tasks',
      );
    }
  }

  async getUpcomingTasks(userId: number) {
    try {
      const tasks = await this.databaseService.task.findMany({
        where: { assigneeId: userId, status: { not: TaskStatus.COMPLETED } },
        include: this.getTaskIncludeQuery(),
      });

      const sortedTasks = tasks.sort((a, b) => {
        const aDeadline = a.deadlines[0]?.dueDate;
        const bDeadline = b.deadlines[0]?.dueDate;

        if (!aDeadline && !bDeadline) return 0;
        if (!aDeadline) return 1;
        if (!bDeadline) return -1;

        return new Date(aDeadline).getTime() - new Date(bDeadline).getTime();
      });

      return {
        tasks: sortedTasks,
        message: 'Upcoming tasks retrieved successfully',
      };
    } catch (e) {
      throw new InternalServerErrorException(
        'Unexpected server error occurred while fetching upcoming tasks',
      );
    }
  }

  async updateTaskStatus(userId: number, taskId: number, payload: StatusDto) {
    try {
      const task = await this.databaseService.task.findUnique({
        where: { id: taskId },
        select: { id: true, creatorId: true, assigneeId: true },
      });

      if (!task) {
        throw new NotFoundException(`Task with ID ${taskId} not found`);
      }

      if (task.assigneeId !== userId) {
        throw new UnauthorizedException(
          `You do not have permission to update the status of this task`,
        );
      }

      await this.databaseService.task.update({
        where: { id: taskId },
        data: { status: payload.status },
      });

      return {
        message: 'Task status updated successfully',
      };
    } catch (error) {
      console.log(error);

      throw new InternalServerErrorException(
        'Unexpected server error occurred',
      );
    }
  }
}
