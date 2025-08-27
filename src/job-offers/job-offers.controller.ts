/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, Patch, Param, Request, UseGuards } from '@nestjs/common';
import { JobOffersService } from './job-offers.service';
import { CreateJobOfferDto } from './dto/create-job-offer.dto';
import { UpdateJobOfferDto } from './dto/update-job-offer.dto';
import { AuthRequest } from 'src/types';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';

@ApiTags('Job Offers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('job-offers')
export class JobOffersController {
  constructor(private readonly jobOffersService: JobOffersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a job offer' })
  @ApiResponse({ status: 201, description: 'Job offer created successfully' })
  @ApiBody({ type: CreateJobOfferDto })
  create(@Body() createJobOfferDto: CreateJobOfferDto, @Request() req: AuthRequest) {
    return this.jobOffersService.create(req.user, createJobOfferDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all job offers for the authenticated user' })
  @ApiResponse({ status: 200, description: 'List of job offers returned' })
  async findAll(@Request() req: AuthRequest) {
    return this.jobOffersService.findAll(req.user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single job offer by ID' })
  @ApiResponse({ status: 200, description: 'Job offer details returned' })
  @ApiResponse({ status: 403, description: 'Access denied or job offer not found' })
  findOne(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.jobOffersService.findOne(req.user, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a job offer' })
  @ApiResponse({ status: 200, description: 'Job offer updated successfully' })
  @ApiBody({ type: UpdateJobOfferDto })
  update(@Param('id') id: string, @Body() updateJobOfferDto: UpdateJobOfferDto) {
    return this.jobOffersService.update(+id, updateJobOfferDto);
  }

  @Patch(':id/reject')
  @ApiOperation({ summary: 'Reject a job offer (for receiver)' })
  @ApiResponse({ status: 200, description: 'Job offer rejected successfully' })
  @ApiResponse({ status: 403, description: 'Not authorized or invalid status' })
  rejectOffer(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.jobOffersService.rejectOffer(id, req.user.id);
  }

  @Patch(':id/accept')
  @ApiOperation({ summary: 'Accept a job offer (for receiver)' })
  @ApiResponse({ status: 200, description: 'Job offer accepted successfully' })
  @ApiResponse({ status: 403, description: 'Not authorized or invalid status' })
  acceptOffer(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.jobOffersService.acceptOffer(id, req.user.id);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel a job offer (for sender)' })
  @ApiResponse({ status: 200, description: 'Job offer cancelled or disputed' })
  @ApiResponse({ status: 403, description: 'Cannot cancel job offer in current status' })
  cancelOffer(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.jobOffersService.cancelOffer(id, req.user.id);
  }
}

