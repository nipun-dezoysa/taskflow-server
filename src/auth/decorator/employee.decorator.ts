import { applyDecorators, UseGuards, SetMetadata } from '@nestjs/common';
import { ROLES_KEY } from './roles.decorator';
import { JwtAuthGuard } from '../guard/jwt-auth.guard';
import { RolesGuard } from '../guard/roles.guard';
import { Role } from '@prisma/client';

export function Employee() {
  return applyDecorators(
    SetMetadata(ROLES_KEY, [Role.EMPLOYEE, Role.MANAGER]),
    UseGuards(JwtAuthGuard, RolesGuard),
  );
}
