import { Controller, Get } from '@nestjs/common';
import { Employee } from 'src/auth/decorator/employee.decorator';
import { DashboardService } from './dashboard.service';
import { GetUser } from 'src/auth/decorator/user.decorator';
import { AuthUser } from 'src/auth/types/auth-user';

@Employee()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  async getDashboardData(@GetUser() user: AuthUser) {
    return this.dashboardService.getDashboardData(user);
  }
}
