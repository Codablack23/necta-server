import { Module } from '@nestjs/common';
import { StatsService } from './stats.service';
import { StatsController } from './stats.controller';
import { UserEntity } from 'src/entities/user.entity';
import { TransactionEntity } from 'src/entities/transactions.entity';
import { JobOffersEntity } from 'src/entities/offers.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity, TransactionEntity, JobOffersEntity]),
  ],
  controllers: [StatsController],
  providers: [StatsService],
})
export class StatsModule {}
