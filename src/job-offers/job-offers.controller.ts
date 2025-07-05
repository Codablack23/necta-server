/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, Patch, Param, Request, UseGuards } from '@nestjs/common';
import { JobOffersService } from './job-offers.service';
import { CreateJobOfferDto } from './dto/create-job-offer.dto';
import { UpdateJobOfferDto } from './dto/update-job-offer.dto';
import { AuthRequest } from 'src/types';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';

@UseGuards(JwtAuthGuard)
@Controller('job-offers')
export class JobOffersController {
  constructor(private readonly jobOffersService: JobOffersService) { }

  @Post()
  create(@Body() createJobOfferDto: CreateJobOfferDto, @Request() req:AuthRequest) {
    return this.jobOffersService.create(req.user,createJobOfferDto);
  }

  @Get()
  async findAll(@Request() req: AuthRequest) {
    const response = this.jobOffersService.findAll(req.user);
    return response;
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.jobOffersService.findOne(req.user, id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateJobOfferDto: UpdateJobOfferDto) {
    return this.jobOffersService.update(+id, updateJobOfferDto);
  }

  @Patch(':id')
  acceptOffer(@Param('id') id: string) {
    return this.jobOffersService.rejectOffer(id);
  }

  @Patch(':id')
  rejectOffer(@Param('id') id: string) {
    return this.jobOffersService.rejectOffer(id);
  }

  @Patch(':id')
  cancelOffer(@Param('id') id: string) {
    return this.jobOffersService.cancelOffer(id);
  }
}
