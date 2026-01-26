import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AdminsService } from './admins.service';
import { AdminListQueryDto } from './dto/create-admin.dto';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { UserRoleGuard } from 'src/guards/auth/roles.guard';
import { ApiBearerAuth } from '@nestjs/swagger';

@UseGuards(JwtAuthGuard, UserRoleGuard)
@ApiBearerAuth()
@Controller('admins')
export class AdminsController {
  constructor(private readonly usersService: AdminsService) {}

  @Get()
  findAll(@Query() query: AdminListQueryDto) {
    return this.usersService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }
}
