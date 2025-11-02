import { Module } from '@nestjs/common';
import { IssuesService } from './issues.service';
import { IssuesController } from './issues.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MessageEntity } from 'src/entities/messages.entity';
import { MessageAttachmentEntity } from 'src/entities/attachments.entity';
import { UserEntity } from 'src/entities/user.entity';
import { IssueEntity } from 'src/entities/issues.entity';
import { ConversationEntity } from 'src/entities/conversations.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MessageEntity,
      MessageAttachmentEntity,
      UserEntity,
      IssueEntity,
      ConversationEntity,
    ]),
  ],
  controllers: [IssuesController],
  providers: [IssuesService],
})
export class IssuesModule {}
