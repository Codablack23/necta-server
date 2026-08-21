import { Module } from '@nestjs/common';
import { EarningsService } from './earnings.service';
import { EarningsController } from './earnings.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EarningEntity } from 'src/entities/earnings.entity';
import { PayoutEntity } from 'src/entities/payout.entity';
import { PayoutAttemptEntity } from 'src/entities/payout_attempt.entity';
import { NotificationsModule } from 'src/notifications/notifications.module';

@Module({
  imports: [
    NotificationsModule,
    TypeOrmModule.forFeature([
      EarningEntity,
      PayoutEntity,
      PayoutAttemptEntity,
    ]),
  ],
  controllers: [EarningsController],
  providers: [EarningsService],
  exports: [EarningsService],
})
export class EarningsModule {}
