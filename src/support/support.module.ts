import { Module } from '@nestjs/common';
import { SupportService } from './support.service';
import { SupportController } from './support.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IssueEntity } from 'src/entities/issues.entity';
import { DisputeEntity } from 'src/entities/disputes.entity';
import { MessageEntity } from 'src/entities/messages.entity';
import { MessageAttachmentEntity } from 'src/entities/attachments.entity';
import { UserEntity } from 'src/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MessageEntity,
      MessageAttachmentEntity,
      IssueEntity,
      DisputeEntity,
      UserEntity,
    ]),
  ],
  controllers: [SupportController],
  providers: [SupportService],
})
export class SupportModule {}
