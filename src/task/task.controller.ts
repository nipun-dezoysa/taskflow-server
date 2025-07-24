import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { TaskService } from './task.service';
import { GetUser } from 'src/auth/decorator/user.decorator';
import { AuthUser } from 'src/auth/types/auth-user';
import { TaskDto } from './dto/task.dto';
import { DeadlineDto } from './dto/deadline.dto';
import { Employee } from 'src/auth/decorator/employee.decorator';
import { StatusDto } from './dto/status.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Manager } from 'src/auth/decorator/manager.decorator';

@Employee()
@ApiBearerAuth('access-token')
@Controller('task')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post()
  async createTask(@GetUser() user: AuthUser, @Body() taskData: TaskDto) {
    return this.taskService.createTask(user.id, taskData);
  }

  @Get('/user/:id/assigned')
  async getUserTasks(@Param('id') userId: string) {
    return this.taskService.getUserAssignedTasks(+userId);
  }

  @Get('/user/:id/created')
  async getUserCreatedTasks(@Param('id') userId: string) {
    return this.taskService.getUserCreatedTasks(+userId);
  }

  @Get('/user/:id/upcoming')
  async getUserUpcomingTasks(@Param('id') userId: string) {
    return this.taskService.getUpcomingTasks(+userId);
  }

  @Get(':id')
  async getTaskById(@Param('id') taskId: string) {
    return this.taskService.getTaskById(+taskId);
  }

  @Manager()
  @Get()
  async getAllTasks() {
    return this.taskService.getAllTasks();
  }

  @Put(':id')
  async updateTask(
    @GetUser() user: AuthUser,
    @Param('id') taskId: string,
    @Body() taskData: TaskDto,
  ) {
    return this.taskService.updateTask(user.id, +taskId, taskData);
  }

  @Delete(':id')
  async deleteTask(@GetUser() user: AuthUser, @Param('id') taskId: string) {
    return this.taskService.deleteTask(user.id, +taskId);
  }

  @Post(':id/deadline')
  async addDeadline(
    @GetUser() user: AuthUser,
    @Param('id') taskId: string,
    @Body() deadlineData: DeadlineDto,
  ) {
    return this.taskService.addDeadline(user.id, +taskId, deadlineData);
  }

  @Patch(':id/status')
  async updateTaskStatus(
    @GetUser() user: AuthUser,
    @Param('id') taskId: string,
    @Body() payload: StatusDto,
  ) {
    return this.taskService.updateTaskStatus(user.id, +taskId, payload);
  }
}
