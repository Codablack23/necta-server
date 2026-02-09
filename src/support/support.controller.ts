import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { SupportService } from './support.service';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { Roles, UserRoleGuard } from 'src/guards/auth/roles.guard';
import { AccountType, AuthRequest } from 'src/types';
import { ApiBearerAuth } from '@nestjs/swagger';
import { IssuesQueryDto } from './support.dto';

@UseGuards(JwtAuthGuard, UserRoleGuard)
@Roles(AccountType.ADMIN)
@ApiBearerAuth()
@Controller('support')
export class SupportController {
  constructor(private readonly supportService: SupportService) {}

  @Get('issues')
  getIssues(@Query() issueQuery: IssuesQueryDto) {
    return this.supportService.getIssues(issueQuery);
  }
  @Get('issues/statistics')
  getIssueStats() {
    return this.supportService.getIssueStats();
  }
  @Get('issues/:id')
  getIssueDetails(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.supportService.getIssueDetails(id, req.user.id);
  }
}
