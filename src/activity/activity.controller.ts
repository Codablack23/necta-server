import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ActivityService } from './activity.service';
import { GetActivityQueryDto } from './dto/create-activity.dto';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { Roles, UserRoleGuard } from 'src/guards/auth/roles.guard';
import { AccountType } from 'src/types';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Activity')
@UseGuards(JwtAuthGuard, UserRoleGuard)
@Roles(AccountType.ADMIN)
@ApiBearerAuth()
@Controller('activity')
export class ActivityController {
  constructor(private readonly activityService: ActivityService) {}

  @Get('')
  @ApiOperation({ summary: 'Get all activities (paginated)' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiOkResponse({
    description: 'Activities retrieved successfully',
    schema: {
      example: {
        success: true,
        message: 'Activities retrieved successfully',
        data: {
          activities: [],
          pagination: {
            page: 1,
            limit: 10,
            total: 120,
            totalPages: 12,
            hasNext: true,
            hasPrev: false,
          },
        },
      },
    },
  })
  findAll(@Query() query: GetActivityQueryDto) {
    return this.activityService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single activity by ID' })
  @ApiParam({
    name: 'id',
    description: 'Activity ID',
    example: 'uuid-here',
  })
  @ApiOkResponse({
    description: 'Activity retrieved successfully',
    schema: {
      example: {
        success: true,
        message: 'Activity retrieved successfully',
        data: {
          activity: {},
        },
      },
    },
  })
  findOne(@Param('id') id: string) {
    return this.activityService.findOne(id);
  }
}
