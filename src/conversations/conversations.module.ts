/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { ConversationsController } from './conversations.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConversationEntity } from 'src/entities/conversations.entity';
import { MilestoneEntity } from 'src/entities/milestones.entity';
import { JobOffersEntity } from 'src/entities/offers.entity';
import { TransactionEntity } from 'src/entities/transactions.entity';
import { UserEntity } from 'src/entities/user.entity';
import { WalletEntity } from 'src/entities/wallet.entity';
import { MessageEntity } from 'src/entities/messages.entity';
import { PinnedConversationEntity } from 'src/entities/pinned_conversations.entity';
import { MutedConversationEntity } from 'src/entities/muted_conversations.entity';
import { BlockedConversationEntity } from 'src/entities/blocked_conversations.entity';
import { MessageAttachmentEntity } from 'src/entities/attachments.entity';
import { MessageVoiceNoteEntity } from 'src/entities/voice_notes.entity';
import { ConversationParticipantEntity } from 'src/entities/participants.entity';
import { NotificationsModule } from 'src/notifications/notifications.module';

@Module({
  imports: [
    NotificationsModule,
    TypeOrmModule.forFeature([
      JobOffersEntity,
      MilestoneEntity,
      ConversationEntity,
      MessageEntity,
      PinnedConversationEntity,
      MutedConversationEntity,
      BlockedConversationEntity,
      MessageAttachmentEntity,
      MessageVoiceNoteEntity,
      UserEntity,
      WalletEntity,
      TransactionEntity,
      ConversationParticipantEntity,
    ]),
  ],
  controllers: [ConversationsController],
  providers: [ConversationsService],
})
export class ConversationsModule {}
