import { applyDecorators, UseGuards, SetMetadata } from '@nestjs/common';
import { ROLES_KEY } from './roles.decorator';
import { JwtAuthGuard } from '../guard/jwt-auth.guard';
import { RolesGuard } from '../guard/roles.guard';
import { Role } from '@prisma/client';

export function Manager() {
  return applyDecorators(
    SetMetadata(ROLES_KEY, [Role.MANAGER]),
    UseGuards(JwtAuthGuard, RolesGuard),
  );
}
