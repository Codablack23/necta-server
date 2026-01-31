import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminsService } from './admins.service';
import { AdminListQueryDto, CreateAdminDto } from './dto/create-admin.dto';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { Roles, UserRoleGuard } from 'src/guards/auth/roles.guard';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AccountType } from 'src/types';

@UseGuards(JwtAuthGuard, UserRoleGuard)
@ApiBearerAuth()
@Controller('admins')
export class AdminsController {
  constructor(private readonly adminService: AdminsService) {}

  @Roles(AccountType.ADMIN)
  @Post('')
  createAdmin(@Body() dto: CreateAdminDto) {
    return this.adminService.createAdmin(dto);
  }

  @Get()
  findAll(@Query() query: AdminListQueryDto) {
    return this.adminService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.adminService.findOne(id);
  }
}
