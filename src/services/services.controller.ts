/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { ServicesService } from './services.service';
import {
  AddLicenseDto,
  AddPastJobDto,
  AddServiceBannerDto,
  AddServiceDescriptionDto,
} from './dto/dto.service';
import { AuthRequest, ServiceListQuery } from 'src/types';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { AddServiceAccount } from 'src/onboarding/dto/onboarding.dto';

@ApiBearerAuth()
@ApiTags('Services')
@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
  @Get()
  @ApiOperation({ summary: 'Get all services (workers & contractors)' })
  @ApiResponse({
    status: 200,
    description: 'List of services retrieved successfully.',
  })
  async getServices(@Query() query: ServiceListQuery,@Request() req:AuthRequest) {
    return this.servicesService.getAllServices(req.user.id,query);
  }


  @UseGuards(JwtAuthGuard)
  @Post()
  @ApiOperation({ summary: 'Add service account (workers & contractors)' })
  @ApiResponse({
    status: 200,
    description: 'Service account added successfully.',
  })
  async addServiceProfile(
    @Body() dto: AddServiceAccount,
    @Request() req: AuthRequest,
  ) {
    return this.servicesService.addServiceProfile(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('description')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add service description for worker or contractor' })
  @ApiBody({ type: AddServiceDescriptionDto })
  @ApiResponse({ status: 201, description: 'Description added successfully.' })
  async addWorkerDescription(
    @Body() dto: AddServiceDescriptionDto,
    @Request() req: AuthRequest,
  ) {
    return this.servicesService.addServiceDescription(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('description')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update service description for worker or contractor',
  })
  @ApiBody({ type: AddServiceDescriptionDto })
  @ApiResponse({
    status: 200,
    description: 'Description updated successfully.',
  })
  async updateWorkerDescription(
    @Body() dto: AddServiceDescriptionDto,
    @Request() req: AuthRequest,
  ) {
    return this.servicesService.updateServiceDescription(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('banner')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add service banner for worker or contractor' })
  @ApiBody({ type: AddServiceBannerDto })
  @ApiResponse({ status: 201, description: 'Banner added successfully.' })
  async addServiceBanner(
    @Body() dto: AddServiceBannerDto,
    @Request() req: AuthRequest,
  ) {
    return this.servicesService.addServiceBanner(req.user.id, dto);
  } 
  
  @UseGuards(JwtAuthGuard)
  @Post('license')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add service banner for worker or contractor' })
  @ApiBody({ type: AddServiceBannerDto })
  @ApiResponse({ status: 201, description: 'Banner added successfully.' })
  async addLicense(
    @Body() dto: AddLicenseDto,
    @Request() req: AuthRequest,
  ) {
    return this.servicesService.addLicense(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('banner')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update service banner for worker or contractor' })
  @ApiBody({ type: AddServiceBannerDto })
  @ApiResponse({ status: 200, description: 'Banner updated successfully.' })
  async updateServiceBanner(
    @Body() dto: AddServiceBannerDto,
    @Request() req: AuthRequest,
  ) {
    return this.servicesService.updateServiceBanner(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('past-jobs')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Add past job to user profile (worker or contractor)',
  })
  @ApiBody({ type: AddPastJobDto })
  @ApiResponse({ status: 201, description: 'Past job added successfully.' })
  async addWorkerPastJobs(
    @Body() dto: AddPastJobDto,
    @Request() req: AuthRequest,
  ) {
    return this.servicesService.addPastJobs(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('past-jobs/:id')
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: 'Job ID' })
  @ApiBody({ type: AddPastJobDto })
  @ApiOperation({ summary: 'Update a specific past job' })
  @ApiResponse({ status: 200, description: 'Past job updated successfully.' })
  async updatePastJob(
    @Param('id') jobId: string,
    @Body() dto: Partial<AddPastJobDto>,
  ) {
    return this.servicesService.updatePastJobs(jobId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('past-jobs/:id')
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: 'Job ID' })
  @ApiOperation({ summary: 'Get details of a specific past job' })
  @ApiResponse({
    status: 200,
    description: 'Past job details retrieved successfully.',
  })
  async getPastJobDetails(@Param('id') jobId: string) {
    return this.servicesService.getPastJob(jobId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('past-jobs/:id')
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: 'Job ID' })
  @ApiOperation({ summary: 'Delete a specific past job' })
  @ApiResponse({ status: 200, description: 'Past job deleted successfully.' })
  async removePastJob(@Param('id') jobId: string) {
    return this.servicesService.deletePastJobs(jobId);
  }

  @Get('seeder')
  @ApiOperation({ summary: 'Seed service list (for development/testing)' })
  @ApiResponse({
    status: 200,
    description: 'Service list seeded successfully.',
  })
  async seedWorkers() {
    return this.servicesService.seedServiceList();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  @ApiParam({ name: 'id', description: 'User ID of service provider' })
  @ApiOperation({
    summary: 'Get detailed information about a single service provider',
  })
  @ApiResponse({
    status: 200,
    description: 'Service details retrieved successfully.',
  })
  async getServiceDetails(
    @Param('id') id: string,
    @Request() req: AuthRequest,
  ) {
    return this.servicesService.getServiceDetails(id, req.user?.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/reviews')
  @ApiParam({ name: 'id', description: 'User ID of service provider' })
  @ApiOperation({
    summary: 'Get service reviews information about a single service provider',
  })
  @ApiResponse({
    status: 200,
    description: 'Service details retrieved successfully.',
  })
  async getServiceReviews(@Param('id') id: string) {
    return this.servicesService.getServiceReviews(id);
  }
}
