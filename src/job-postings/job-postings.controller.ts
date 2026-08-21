import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JobPostingsService } from './job-postings.service';
import {
  CreateJobPostingDto,
  ApplyJobPostingDto,
} from './dto/create-job-posting.dto';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { AuthRequest } from 'src/types';
import { UpdateJobPostingDto } from './dto/update-job-posting.dto';

@ApiTags('Job Postings')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('job-postings')
export class JobPostingsController {
  constructor(private readonly jobPostingsService: JobPostingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new job posting' })
  @ApiResponse({ status: 201, description: 'Job posting created successfully' })
  create(@Request() req: AuthRequest, @Body() dto: CreateJobPostingDto) {
    return this.jobPostingsService.create(dto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all job postings' })
  @ApiResponse({
    status: 200,
    description: 'All job postings retrieved successfully',
  })
  findAll(@Req() req: AuthRequest) {
    return this.jobPostingsService.findAll(req.user);
  }

  @Get('me')
  @ApiOperation({
    summary: 'Get all job postings created by the logged-in user',
  })
  @ApiResponse({
    status: 200,
    description: 'Your job postings retrieved successfully',
  })
  getMyPostings(@Request() req: AuthRequest) {
    return this.jobPostingsService.findByUser(req.user.id);
  }
  @Get('me/stats')
  @ApiOperation({
    summary: 'Get all job postings created by the logged-in user',
  })
  @ApiResponse({
    status: 200,
    description: 'Your job postings stats retrieved successfully',
  })
  getUserPostingStats(@Request() req: AuthRequest) {
    return this.jobPostingsService.getUserJobPostingStats(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single job posting by ID' })
  @ApiResponse({
    status: 200,
    description: 'Job posting retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Job posting not found' })
  findOne(@Param('id') id: string) {
    return this.jobPostingsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Get a single job posting by ID' })
  @ApiResponse({
    status: 200,
    description: 'Job posting retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Job posting not found' })
  updateJobPosting(
    @Param('id') id: string,
    @Request() req: AuthRequest,
    @Body() dto: UpdateJobPostingDto,
  ) {
    return this.jobPostingsService.updateJobPosting(id, dto, req.user.id);
  }

  @Delete(':id/close')
  @ApiOperation({ summary: 'Close job posting' })
  @ApiResponse({
    status: 200,
    description: 'Job posting retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Job posting not found' })
  closeJobPosting(@Request() req: AuthRequest, @Param('id') id: string) {
    return this.jobPostingsService.closeJobPosting(req.user.id, id);
  }

  @Get(':id/applications')
  @ApiOperation({ summary: 'Get all applications for a job posting' })
  @ApiResponse({
    status: 200,
    description: 'Applications retrieved successfully',
  })
  getApplications(@Param('id') id: string) {
    return this.jobPostingsService.getApplications(id);
  }

  @Post(':id/application')
  @ApiOperation({ summary: 'Apply for a job posting' })
  @ApiResponse({
    status: 201,
    description: 'Application submitted successfully',
  })
  applyForJob(
    @Request() req: AuthRequest,
    @Param('id') id: string,
    @Body() dto: ApplyJobPostingDto,
  ) {
    return this.jobPostingsService.apply(id, req.user.id, dto);
  }

  @Post(':id/applications/:application_id/accept')
  @ApiOperation({ summary: 'Accept a job application' })
  @ApiResponse({
    status: 200,
    description: 'Application accepted successfully',
  })
  @ApiResponse({ status: 404, description: 'Application not found' })
  acceptApplication(
    @Param('id') id: string,
    @Param('application_id') applicationId: string,
    @Request() req: AuthRequest,
  ) {
    return this.jobPostingsService.acceptApplication(
      id,
      applicationId,
      req.user.id,
    );
  }
}
