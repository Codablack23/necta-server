/* eslint-disable prettier/prettier */

import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { OnboardingModule } from './onboarding/onboarding.module';
import { UserModule } from './user/user.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WalletModule } from './wallet/wallet.module';
import { CommonModule } from './common/common.module';
import { ServicesModule } from './services/services.module';
import { JobOffersModule } from './job-offers/job-offers.module';
import { ConversationsModule } from './conversations/conversations.module';
import { SocketsModule } from './sockets/sockets.module';
import { PaymentsModule } from './payments/payments.module';
import { NotificationsModule } from './notifications/notifications.module';
import { FavouritesModule } from './favourites/favourites.module';
import { BlockedUsersModule } from './blocked_users/blocked_users.module';
import { IssuesModule } from './issues/issues.module';
import { JobPostingsModule } from './job-postings/job-postings.module';
import { SeedersModule } from './seeders/seeders.module';
import { StatsModule } from './stats/stats.module';
import { ActivityModule } from './activity/activity.module';
import { UsersModule } from './users/users.module';
import { AdminsModule } from './admins/admins.module';
import { SupportModule } from './support/support.module';
import { EarningsModule } from './earnings/earnings.module';
import dbConfig from './config/db.config';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: dbConfig,
    }),
    AuthModule,
    OnboardingModule,
    UserModule,
    WalletModule,
    CommonModule,
    ServicesModule,
    JobOffersModule,
    ConversationsModule,
    SocketsModule,
    PaymentsModule,
    NotificationsModule,
    FavouritesModule,
    BlockedUsersModule,
    IssuesModule,
    JobPostingsModule,
    SeedersModule,
    StatsModule,
    ActivityModule,
    UsersModule,
    AdminsModule,
    SupportModule,
    EarningsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
