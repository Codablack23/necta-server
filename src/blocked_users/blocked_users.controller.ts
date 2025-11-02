import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Request,
  UseGuards,
} from '@nestjs/common';
import { BlockedUsersService } from './blocked_users.service';
import { CreateBlockedUserDto } from './dto/create-blocked_user.dto';
import { AuthRequest } from 'src/types';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';

@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('blocked-users')
export class BlockedUsersController {
  constructor(private readonly blockedUsersService: BlockedUsersService) {}

  @Post()
  create(
    @Body() createBlockedUserDto: CreateBlockedUserDto,
    @Request() req: AuthRequest,
  ) {
    return this.blockedUsersService.create(req.user.id, createBlockedUserDto);
  }

  @Get()
  findAll(@Request() req: AuthRequest) {
    return this.blockedUsersService.findAll(req.user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.blockedUsersService.remove(req.user.id, id);
  }
}
