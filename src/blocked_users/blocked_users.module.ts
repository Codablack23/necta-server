import { Module } from '@nestjs/common';
import { BlockedUsersService } from './blocked_users.service';
import { BlockedUsersController } from './blocked_users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { BlockedUsersEntity } from 'src/entities/block_users.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity, BlockedUsersEntity])],
  controllers: [BlockedUsersController],
  providers: [BlockedUsersService],
})
export class BlockedUsersModule {}
