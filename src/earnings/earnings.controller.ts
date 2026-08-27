import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { EarningsService } from './earnings.service';
import { CreatePayoutDto, GetEarningsDto } from './dto/create-earning.dto';
import { AuthRequest } from 'src/types';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('earnings')
export class EarningsController {
  constructor(private readonly earningsService: EarningsService) {}

  @Get('balance')
  getBalance(@Req() req: AuthRequest) {
    return this.earningsService.getBalance(req.user.id);
  }

  @Get('summary')
  getSummary(@Req() req: any) {
    return this.earningsService.getSummary(req.user.id);
  }

  @Post('payouts')
  createPayout(@Req() req: any, @Body() dto: CreatePayoutDto) {
    return this.earningsService.createPayout(req.user.id, dto.amount);
  }

  @Get('payouts')
  getPayouts(
    @Req() req: AuthRequest,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.earningsService.getPayouts(req.user.id, {
      page,
      limit,
    });
  }

  @Get('payouts/:id')
  getPayout(@Req() req: AuthRequest, @Param('id') id: string) {
    return this.earningsService.getPayout(req.user.id, id);
  }

  @Get()
  findAll(@Req() req: AuthRequest, @Query() query: GetEarningsDto) {
    return this.earningsService.findAll(req.user.id, query);
  }

  @Get(':id')
  findOne(@Req() req: any, @Param('id') id: string) {
    return this.earningsService.findOne(id, req.user.id);
  }
}
