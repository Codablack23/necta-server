import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { IssuesService } from './issues.service';
import { CreateIssueDto } from './dto/create-issue.dto';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { AuthRequest } from 'src/types';
import { ApiBearerAuth } from '@nestjs/swagger';

@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('issues')
export class IssuesController {
  constructor(private readonly issuesService: IssuesService) {}

  @Post()
  create(@Request() req: AuthRequest, @Body() createIssueDto: CreateIssueDto) {
    return this.issuesService.create(req.user.id, createIssueDto);
  }

  @Get()
  findAll(@Request() req: AuthRequest) {
    return this.issuesService.findAll(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.issuesService.findOne(req.user.id, id);
  }
}
