import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';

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
   *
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
   * Get total earnings for a user.
   */
  private async getTotalEarned(userId: string) {
    const total = await this.earningRepository.sum('amount', {
      user: {
        id: userId,
      },
    });

    return Number(total ?? 0) / 100;
  }

  /**
   * Get total payouts for a user.
   *
   * Both pending and successful payouts are included because
   * pending payouts have already been reserved from the balance.
   */
  private async getTotalPayouts(userId: string) {
    const total = await this.payoutRepository.sum('amount', {
      user: {
        id: userId,
      },
      status: PayoutStatus.PENDING,
    });

    const successfulTotal = await this.payoutRepository.sum('amount', {
      user: {
        id: userId,
      },
      status: PayoutStatus.SUCCESS,
    });

    console.log({ pendingTotal: total, successfulTotal });

    const payoutAmount = Number(total ?? 0) + Number(successfulTotal ?? 0);

    return payoutAmount / 100;
  }

  /**
   * Calculate the user's earning balance.
   */
  private async calculateBalance(userId: string) {
    const [totalEarned, totalPayouts] = await Promise.all([
      this.getTotalEarned(userId),
      this.getTotalPayouts(userId),
    ]);

    const availableBalance = Math.max(totalEarned - totalPayouts, 0);

    return {
      totalEarned,
      totalPayouts,
      availableBalance,
    };
  }

  /**
   * Get the user's available earnings balance.
   */
  async getBalance(userId: string) {
    const { totalEarned, totalPayouts, availableBalance } =
      await this.calculateBalance(userId);

    return ResponseProvider.getSuccessResponse({
      data: {
        total_earned: totalEarned,
        total_payouts: totalPayouts,
        available_balance: availableBalance,
      },
      message: 'Earnings balance retrieved successfully.',
    });
  }

  /**
   * Get earnings summary.
   */
  async getSummary(userId: string) {
    const [totalEarned, totalPayouts, earningCount] = await Promise.all([
      this.getTotalEarned(userId),
      this.getTotalPayouts(userId),
      this.earningRepository.count({
        where: {
          user: {
            id: userId,
          },
        },
      }),
    ]);

    const availableBalance = Math.max(totalEarned - totalPayouts, 0);

    return ResponseProvider.getSuccessResponse({
      data: {
        total_earned: totalEarned,
        total_payouts: totalPayouts,
        available_balance: availableBalance,
        earning_count: earningCount,
      },
      message: 'Earnings summary retrieved successfully.',
    });
  }

  /**
   * Get paginated earnings history.
   */
  async findAll(userId: string, query: GetEarningsDto) {
    const page = Math.max(query.page ?? 1, 1);

    const limit = Math.min(Math.max(query.limit ?? 20, 1), 100);

    const where: FindOptionsWhere<EarningEntity> = {
      user: {
        id: userId,
      },
    };

    if (query.source) {
      where.source = query.source;
    }

    const [earnings, total] = await this.earningRepository.findAndCount({
      where,
      order: {
        created_at: 'DESC',
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    return ResponseProvider.getSuccessResponse({
      data: {
        earnings,
        pagination: {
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
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new BadRequestException(
        ResponseProvider.generateFailedResponse(
          'Payout amount must be greater than zero.',
        ),
      );
    }

    const { availableBalance } = await this.calculateBalance(user.id);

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
    const page = Math.max(options?.page ?? 1, 1);

    const limit = options?.limit ?? 20;

    const [payouts, total] = await this.payoutRepository.findAndCount({
      where: {
        user: {
          id: userId,
        },
      },
      order: {
        created_at: 'DESC',
      },
    });

    return ResponseProvider.getSuccessResponse({
      data: {
        payouts,
        pagination: {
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
