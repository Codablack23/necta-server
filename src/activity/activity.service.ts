import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ActivityEntity } from 'src/entities/activity.entity';
import { Repository } from 'typeorm';
import { GetActivityQueryDto } from './dto/create-activity.dto';
import { ResponseProvider } from 'src/providers/response.provider';

@Injectable()
export class ActivityService {
  constructor(
    @InjectRepository(ActivityEntity)
    private readonly activityRepo: Repository<ActivityEntity>,
  ) {}

  async findAll(query: GetActivityQueryDto) {
    const page = query.page;
    const limit = query.limit;
    const offset = (page - 1) * limit;

    const [activities, total] = await this.activityRepo.findAndCount({
      take: limit,
      skip: offset,
      order: {
        created_at: 'DESC',
      },
    });

    const totalPages = Math.ceil(total / limit);

    return ResponseProvider.getSuccessResponse({
      message: 'Activities retrieved successfully',
      data: {
        activities,
        pagination: {
          page,
          limit,
          total,
          total_pages: totalPages,
          has_next: page < totalPages,
          has_prev: page > 1,
        },
      },
    });
  }

  async findOne(id: string) {
    const activity = await this.activityRepo.findOne({
      where: {
        id,
      },
    });

    if (!activity) {
      throw new NotFoundException(
        ResponseProvider.getFailedResponse({
          message: 'Activity does not exists',
        }),
      );
    }

    return ResponseProvider.getSuccessResponse({
      message: 'Activity retrieved successfully',
      data: {
        activity,
      },
    });
  }
}
