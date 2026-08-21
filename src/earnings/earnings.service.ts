import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { EarningEntity } from 'src/entities/earnings.entity';
import { PayoutEntity, PayoutStatus } from 'src/entities/payout.entity';
import { UserEntity } from 'src/entities/user.entity';

import { CreateEarningDto, GetEarningsDto } from './dto/create-earning.dto';
import { ResponseProvider } from 'src/providers/response.provider';
import { NotificationsService } from 'src/notifications/notifications.service';
import { NotificationScope } from 'src/entities/user-notification.entity';

@Injectable()
export class EarningsService {
  constructor(
    @InjectRepository(EarningEntity)
    private readonly earningRepository: Repository<EarningEntity>,

    @InjectRepository(PayoutEntity)
    private readonly payoutRepository: Repository<PayoutEntity>,

    private readonly notificationService: NotificationsService,
  ) {}

  /**
   * Internal only.
   * Creates an earning record.
   */
  async create(user: UserEntity, createEarningDto: CreateEarningDto) {
    const earning = this.earningRepository.create({
      ...createEarningDto,
      user,
    });

    const saved = await this.earningRepository.save(earning);

    void this.notificationService.createNotification(user, {
      title: 'Earnings Received',
      scope: NotificationScope.EARNINGS,
      message: `You received ${saved.amount} from ${saved.title}.`,
      resource_id: saved.id,
    });

    return ResponseProvider.getSuccessResponse({
      data: {
        earning: saved,
      },
      message: 'Earning created successfully.',
    });
  }

  /**
   * Get the user's available earnings balance.
   */
  async getBalance(userId: string) {
    const earnings = await this.earningRepository
      .createQueryBuilder('earning')
      .select('COALESCE(SUM(earning.amount), 0)', 'total')
      .where('earning.user_id = :userId', { userId })
      .getRawOne();

    const payouts = await this.payoutRepository
      .createQueryBuilder('payout')
      .select('COALESCE(SUM(payout.amount), 0)', 'total')
      .where('payout.user_id = :userId', { userId })
      .andWhere('payout.status IN (:...statuses)', {
        statuses: [PayoutStatus.PENDING, PayoutStatus.SUCCESS],
      })
      .getRawOne();

    const totalEarned = Number(earnings?.total ?? 0);
    const totalPayouts = Number(payouts?.total ?? 0);

    return ResponseProvider.getSuccessResponse({
      data: {
        total_earned: totalEarned,
        total_payouts: totalPayouts,
        available_balance: Math.max(totalEarned - totalPayouts, 0),
      },
      message: 'Earnings balance retrieved successfully.',
    });
  }

  /**
   * Get earnings summary.
   */
  async getSummary(userId: string) {
    const earnings = await this.earningRepository
      .createQueryBuilder('earning')
      .select('COUNT(earning.id)', 'count')
      .addSelect('COALESCE(SUM(earning.amount), 0)', 'total')
      .where('earning.user_id = :userId', { userId })
      .getRawOne();

    const payouts = await this.payoutRepository
      .createQueryBuilder('payout')
      .select('COALESCE(SUM(payout.amount), 0)', 'total')
      .where('payout.user_id = :userId', { userId })
      .andWhere('payout.status IN (:...statuses)', {
        statuses: [PayoutStatus.PENDING, PayoutStatus.SUCCESS],
      })
      .getRawOne();

    const totalEarned = Number(earnings?.total ?? 0);
    const totalPayouts = Number(payouts?.total ?? 0);

    return ResponseProvider.getSuccessResponse({
      data: {
        total_earned: totalEarned,
        total_payouts: totalPayouts,
        available_balance: Math.max(totalEarned - totalPayouts, 0),
        earning_count: Number(earnings?.count ?? 0),
      },
      message: 'Earnings summary retrieved successfully.',
    });
  }

  /**
   * Get paginated earnings history.
   */
  async findAll(userId: string, query: GetEarningsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const qb = this.earningRepository
      .createQueryBuilder('earning')
      .where('earning.user_id = :userId', {
        userId,
      })
      .orderBy('earning.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (query.source) {
      qb.andWhere('earning.source = :source', {
        source: query.source,
      });
    }

    const [items, total] = await qb.getManyAndCount();

    return ResponseProvider.getSuccessResponse({
      data: {
        items,
        meta: {
          page,
          limit,
          total,
          total_pages: Math.ceil(total / limit),
        },
      },
      message: 'Earnings retrieved successfully.',
    });
  }

  /**
   * Get one earning belonging to the authenticated user.
   */
  async findOne(id: string, userId: string) {
    const earning = await this.earningRepository.findOne({
      where: {
        id,
        user: {
          id: userId,
        },
      },
    });

    if (!earning) {
      throw new NotFoundException(
        ResponseProvider.generateFailedResponse('Earning not found.'),
      );
    }

    return ResponseProvider.getSuccessResponse({
      data: {
        earning,
      },
      message: 'Earning retrieved successfully.',
    });
  }

  /**
   * Create a payout request against available earnings.
   */
  async createPayout(user: UserEntity, amount: number) {
    if (amount <= 0) {
      throw new BadRequestException(
        ResponseProvider.generateFailedResponse(
          'Payout amount must be greater than zero.',
        ),
      );
    }

    const earnings = await this.earningRepository
      .createQueryBuilder('earning')
      .select('COALESCE(SUM(earning.amount), 0)', 'total')
      .where('earning.user_id = :userId', {
        userId: user.id,
      })
      .getRawOne();

    const payouts = await this.payoutRepository
      .createQueryBuilder('payout')
      .select('COALESCE(SUM(payout.amount), 0)', 'total')
      .where('payout.user_id = :userId', {
        userId: user.id,
      })
      .andWhere('payout.status IN (:...statuses)', {
        statuses: [PayoutStatus.PENDING, PayoutStatus.SUCCESS],
      })
      .getRawOne();

    const totalEarned = Number(earnings?.total ?? 0);

    const totalPayouts = Number(payouts?.total ?? 0);

    const availableBalance = Math.max(totalEarned - totalPayouts, 0);

    if (amount > availableBalance) {
      throw new BadRequestException(
        ResponseProvider.generateFailedResponse(
          'Insufficient earnings balance.',
        ),
      );
    }

    const payout = this.payoutRepository.create({
      user,
      amount,
      status: PayoutStatus.PENDING,
    });

    const saved = await this.payoutRepository.save(payout);

    return ResponseProvider.getSuccessResponse({
      data: {
        payout: saved,
      },
      message: 'Payout request created successfully.',
    });
  }

  /**
   * Get paginated payout history.
   */
  async getPayouts(
    userId: string,
    options?: {
      page?: number;
      limit?: number;
    },
  ) {
    const page = options?.page ?? 1;
    const limit = options?.limit ?? 20;

    const [items, total] = await this.payoutRepository.findAndCount({
      where: {
        user: {
          id: userId,
        },
      },
      order: {
        created_at: 'DESC',
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    return ResponseProvider.getSuccessResponse({
      data: {
        items,
        meta: {
          page,
          limit,
          total,
          total_pages: Math.ceil(total / limit),
        },
      },
      message: 'Payouts retrieved successfully.',
    });
  }

  /**
   * Get one payout belonging to the authenticated user.
   */
  async getPayout(userId: string, payoutId: string) {
    const payout = await this.payoutRepository.findOne({
      where: {
        id: payoutId,
        user: {
          id: userId,
        },
      },
      relations: {
        attempts: true,
      },
    });

    if (!payout) {
      throw new NotFoundException(
        ResponseProvider.generateFailedResponse('Payout not found.'),
      );
    }

    return ResponseProvider.getSuccessResponse({
      data: {
        payout,
      },
      message: 'Payout retrieved successfully.',
    });
  }
}
