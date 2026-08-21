/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, Patch, Param, Request, UseGuards, Query } from '@nestjs/common';
import { JobOffersService } from './job-offers.service';
import { CreateJobOfferDto } from './dto/create-job-offer.dto';
import { JobTerminationDto, ReviewJobDto, UpdateJobOfferDto } from './dto/update-job-offer.dto';
import { AuthRequest, JobOfferQuery } from 'src/types';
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
  async findAll(@Request() req: AuthRequest,@Query() jobOfferQuery:JobOfferQuery) {
    return this.jobOffersService.findAll(req.user,jobOfferQuery);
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
  update(@Param('id') id: string, @Body() updateJobOfferDto: UpdateJobOfferDto,@Request() req:AuthRequest) {
    return this.jobOffersService.update(id, updateJobOfferDto,req.user.id);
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

  @Patch(':id/commence')
  @ApiOperation({ summary: 'Accept a job offer (for receiver)' })
  @ApiResponse({ status: 200, description: 'Job offer accepted successfully' })
  @ApiResponse({ status: 403, description: 'Not authorized or invalid status' })
  commenceJob(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.jobOffersService.commenceJob(id, req.user.id);
  }
  
  @Patch(':id/complete')
  @ApiOperation({ summary: 'Complete a job offer ' })
  @ApiResponse({ status: 200, description: 'Job offer completed successfully' })
  @ApiResponse({ status: 403, description: 'Not authorized or invalid status' })
  completeJob(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.jobOffersService.completeOffer(id, req.user.id);
  }

  @Patch(':id/approve')
  @ApiOperation({ summary: 'Complete a job offer ' })
  @ApiResponse({ status: 200, description: 'Job offer completed successfully' })
  @ApiResponse({ status: 403, description: 'Not authorized or invalid status' })
  approveJobReview(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.jobOffersService.acceptCompletionRequest(id, req.user.id);
  }
  
  @Patch(':id/review')
  @ApiOperation({ summary: 'Review a completed job offer ' })
  @ApiResponse({ status: 200, description: 'Job offer reviewed successfully' })
  @ApiResponse({ status: 403, description: 'Not authorized or invalid status' })
  addJobReview(@Param('id') id: string, @Request() req: AuthRequest, @Body() reviewJobDto:ReviewJobDto) {
    return this.jobOffersService.reviewJob(id, req.user.id,reviewJobDto);
  } 

  @Patch(':id/reject-review')
  @ApiOperation({ summary: 'Complete a job offer ' })
  @ApiResponse({ status: 200, description: 'Job offer review completed successfully' })
  @ApiResponse({ status: 403, description: 'Not authorized or invalid status' })
  rejectJobReview(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.jobOffersService.rejectReview(id, req.user.id);
  } 
  
  @Post(':id/termination')
  @ApiOperation({ summary: 'Create a job offer termination request' })
  createTerminationRequest(@Param('id') id: string, @Request() req: AuthRequest,@Body() terminationDto:JobTerminationDto) {
    return this.jobOffersService.createJobOfferTermination(id, req.user.id,terminationDto.reason);
  }
  @Post(':id/termination/accept')
  @ApiOperation({ summary: 'Accept a job offer termination request ' })
  acceptTerminationRequest(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.jobOffersService.acceptTerminationRequest(id, req.user.id);
  } 
  @Post(':id/termination/reject')
  @ApiOperation({ summary: 'Complete a job offer ' })
  @ApiResponse({ status: 200, description: 'Job offer review completed successfully' })
  @ApiResponse({ status: 403, description: 'Not authorized or invalid status' })
  rejectTerminationRequest(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.jobOffersService.rejectTerminationRequest(id, req.user.id);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel a job offer (for sender)' })
  @ApiResponse({ status: 200, description: 'Job offer cancelled or disputed' })
  @ApiResponse({ status: 403, description: 'Cannot cancel job offer in current status' })
  cancelOffer(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.jobOffersService.cancelOffer(id, req.user.id);
  }
}

