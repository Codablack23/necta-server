import { Module } from '@nestjs/common';
import { SeedersService } from './seeders.service';
import { SeedersController } from './seeders.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { AdminProfileEntity } from 'src/entities/admin.entity';
import { AdminPermissionEntity } from 'src/entities/permissions.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      AdminProfileEntity,
      AdminPermissionEntity,
    ]),
  ],
  controllers: [SeedersController],
  providers: [SeedersService],
})
export class SeedersModule {}
