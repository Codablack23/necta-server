/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { WorkerEntity } from 'src/entities/worker.entity';
import { ContractorEntity } from 'src/entities/contractor.entity';
import { ClientEntity } from 'src/entities/client.entity';
import { KycEntity } from 'src/entities/kyc.entity';
import { UserLocationEntity } from 'src/entities/location.entity';
import { SensitiveActionGuard } from 'src/guards/sensitive-actions';
import { AuthModule } from 'src/auth/auth.module';
import { SensitiveTokenEntity } from 'src/entities/sensitive_token.entity';


@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      WorkerEntity,
      KycEntity,
      ContractorEntity,
      ClientEntity,
      UserLocationEntity,
      SensitiveTokenEntity
    ]),
    AuthModule,
  ],
  controllers: [UserController],
  providers: [UserService,SensitiveActionGuard],
})
export class UserModule {}
