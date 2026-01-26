import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DateTime } from 'luxon';
import { Between, Repository } from 'typeorm';
import { JobOffersEntity } from 'src/entities/offers.entity';
import {
  TransactionEntity,
  TransactionPurpose,
  TransactionType,
} from 'src/entities/transactions.entity';
import { UserEntity } from 'src/entities/user.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import { JobOfferStatus } from 'src/types';

@Injectable()
export class StatsService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,

    @InjectRepository(TransactionEntity)
    private readonly transactionsRepo: Repository<TransactionEntity>,

    @InjectRepository(JobOffersEntity)
    private readonly jobOfferRepo: Repository<JobOffersEntity>,
  ) {}

  private percentageChange(current: number, previous: number): number {
    if (previous === 0) return current === 0 ? 0 : 100;
    return ((current - previous) / previous) * 100;
  }

  async getStats() {
    const now = DateTime.now();
    const lastMonth = now.minus({ month: 1 });
    const twoMonthsAgo = now.minus({ month: 2 });

    /**
     * USERS
     */
    const [totalUserCount, thisMonthUserCount, lastMonthUserCount] =
      await Promise.all([
        this.userRepo.count(),
        this.userRepo.count({
          where: {
            created_at: Between(lastMonth.toJSDate(), now.toJSDate()),
          },
        }),
        this.userRepo.count({
          where: {
            created_at: Between(twoMonthsAgo.toJSDate(), lastMonth.toJSDate()),
          },
        }),
      ]);

    const users = {
      total: totalUserCount,
      percentage_change: this.percentageChange(
        thisMonthUserCount,
        lastMonthUserCount,
      ),
    };

    /**
     * REVENUE (AMOUNT, NOT COUNT)
     */
    const [totalRevenue, thisMonthRevenue, lastMonthRevenue] =
      await Promise.all([
        this.transactionsRepo
          .createQueryBuilder('t')
          .select('COALESCE(SUM(t.amount), 0)', 'sum')
          .where('t.purpose = :purpose', {
            purpose: TransactionPurpose.CHARGE,
          })
          .andWhere('t.type = :type', {
            type: TransactionType.CREDIT,
          })
          .getRawOne()
          .then((r) => Number(r.sum)),

        this.transactionsRepo
          .createQueryBuilder('t')
          .select('COALESCE(SUM(t.amount), 0)', 'sum')
          .where('t.purpose = :purpose', {
            purpose: TransactionPurpose.CHARGE,
          })
          .andWhere('t.type = :type', {
            type: TransactionType.CREDIT,
          })
          .andWhere('t.created_at BETWEEN :start AND :end', {
            start: lastMonth.toJSDate(),
            end: now.toJSDate(),
          })
          .getRawOne()
          .then((r) => Number(r.sum)),

        this.transactionsRepo
          .createQueryBuilder('t')
          .select('COALESCE(SUM(t.amount), 0)', 'sum')
          .where('t.purpose = :purpose', {
            purpose: TransactionPurpose.CHARGE,
          })
          .andWhere('t.type = :type', {
            type: TransactionType.CREDIT,
          })
          .andWhere('t.created_at BETWEEN :start AND :end', {
            start: twoMonthsAgo.toJSDate(),
            end: lastMonth.toJSDate(),
          })
          .getRawOne()
          .then((r) => Number(r.sum)),
      ]);

    const revenue = {
      total: totalRevenue,
      percentage_change: this.percentageChange(
        thisMonthRevenue,
        lastMonthRevenue,
      ),
    };

    /**
     * JOB OFFERS
     */
    const [totalJobOfferCount, thisMonthJobOfferCount, lastMonthJobOfferCount] =
      await Promise.all([
        this.jobOfferRepo.count({
          where: {
            status: JobOfferStatus.IN_PROGRESS,
          },
        }),
        this.jobOfferRepo.count({
          where: {
            status: JobOfferStatus.IN_PROGRESS,
            start_date: Between(lastMonth.toJSDate(), now.toJSDate()),
          },
        }),
        this.jobOfferRepo.count({
          where: {
            status: JobOfferStatus.IN_PROGRESS,
            start_date: Between(twoMonthsAgo.toJSDate(), lastMonth.toJSDate()),
          },
        }),
      ]);

    const job_offer = {
      total: totalJobOfferCount,
      percentage_change: this.percentageChange(
        thisMonthJobOfferCount,
        lastMonthJobOfferCount,
      ),
    };

    return ResponseProvider.getSuccessResponse({
      message: 'Stats retrieved successfully',
      data: {
        users,
        revenue,
        job_offer,
      },
    });
  }
}
