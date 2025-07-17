import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { TaskDto } from './dto/task.dto';
import { DeadlineDto } from './dto/deadline.dto';

@Injectable()
export class TaskService {
  constructor(private readonly databaseService: DatabaseService) {}

  async createTask(userId: number, taskData: TaskDto) {
    const task = await this.databaseService.task.create({
      data: {
        title: taskData.title,
        description: taskData.description,
        assigneeId: taskData.assigneeId,
        creatorId: userId,
      },
    });

    if (taskData.dueDate) {
      await this.createDeadlineForTask(task.id, taskData.dueDate);
    }

    return await this.getTaskById(task.id);
  }

  async getTaskById(taskId: number) {
    const task = await this.databaseService.task.findUnique({
      where: { id: taskId },
      include: {
        assignee: true,
        creator: true,
        deadlines: true,
      },
    });
    if (!task) {
      throw new NotFoundException(`Task with ID ${taskId} not found`);
    }
    return task;
  }

  async updateTask(userId: number, taskId: number, taskData: TaskDto) {
    const existingTask = await this.getTaskById(taskId);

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
      },
      include: {
        assignee: true,
        creator: true,
        deadlines: true,
      },
    });
    return task;
  }

  async deleteTask(userId: number, taskId: number) {
    const existingTask = await this.getTaskById(taskId);

    if (existingTask.creatorId !== userId) {
      throw new UnauthorizedException(
        `You do not have permission to delete this task`,
      );
    }

    await this.databaseService.task.delete({
      where: { id: taskId },
    });
  }

  async addDeadline(userId: number, taskId: number, deadline: DeadlineDto) {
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
  }

  private async createDeadlineForTask(taskId: number, dueDate: string | Date) {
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
  }
}
