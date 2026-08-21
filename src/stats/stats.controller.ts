import { Controller, Get, UseGuards } from '@nestjs/common';
import { StatsService } from './stats.service';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { Roles, UserRoleGuard } from 'src/guards/auth/roles.guard';
import { UserType } from 'src/types';

@UseGuards(JwtAuthGuard, UserRoleGuard)
@Roles(UserType.ADMIN)
@ApiBearerAuth()
@Controller('stats')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('')
  getStats() {
    return this.statsService.getStats();
  }
}
