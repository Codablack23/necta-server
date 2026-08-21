/* eslint-disable prettier/prettier */
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';

import {
  CreateConversationDto,
  CreateConversationWithMessageDto,
} from './dto/create-conversation.dto';
import { UserEntity } from 'src/entities/user.entity';
import { ConversationEntity } from 'src/entities/conversations.entity';
import { MessageEntity } from 'src/entities/messages.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import {
  AuthUser,
  ConversationAction,
  ConversationStatus,
  ConversationType,
  MessageType,
} from 'src/types';
import { UpdateConversationDto } from './dto/update-conversation.dto';
import { MutedConversationEntity } from 'src/entities/muted_conversations.entity';
import { BlockedConversationEntity } from 'src/entities/blocked_conversations.entity';
import { PinnedConversationEntity } from 'src/entities/pinned_conversations.entity';
import { MessageAttachmentEntity } from 'src/entities/attachments.entity';
import { MessageVoiceNoteEntity } from 'src/entities/voice_notes.entity';
import { SendMessageDto } from './dto/send-message.dto';
import { v4 } from 'uuid';
import { ConversationParticipantEntity } from 'src/entities/participants.entity';
import { NotificationsService } from 'src/notifications/notifications.service';
import { NotificationScope } from 'src/entities/user-notification.entity';

@Injectable()
export class ConversationsService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,

    @InjectRepository(ConversationEntity)
    private readonly conversationRepository: Repository<ConversationEntity>,

    @InjectRepository(ConversationParticipantEntity)
    private readonly participantRepo: Repository<ConversationParticipantEntity>,

    @InjectRepository(MessageEntity)
    private readonly messageRepository: Repository<MessageEntity>,

    @InjectRepository(MutedConversationEntity)
    private readonly mutedConversationRepo: Repository<MutedConversationEntity>,

    @InjectRepository(BlockedConversationEntity)
    private readonly blockedConversationRepo: Repository<BlockedConversationEntity>,

    @InjectRepository(PinnedConversationEntity)
    private readonly pinnedConversationRepository: Repository<PinnedConversationEntity>,

    @InjectRepository(MessageAttachmentEntity)
    private readonly attachmentRepository: Repository<MessageAttachmentEntity>,

    @InjectRepository(MessageVoiceNoteEntity)
    private readonly voiceNoteRepository: Repository<MessageVoiceNoteEntity>,

    private notificationService: NotificationsService,
  ) {}

  /**
   * Creates a new conversation between the authenticated user and a receiver.
   * @param authUser Authenticated user initiating the conversation
   * @param dto DTO containing the receiver's ID
   */
  async create(authUser: AuthUser, dto: CreateConversationDto) {
    const receiver = await this.userRepository.findOne({
      where: {
        id: dto.receiver_id,
      },
    });

    if (!receiver) {
      throw new BadRequestException('Sorry, User does not exist');
    }

    const existingConversation = await this.conversationRepository
      .createQueryBuilder('conversation')
      .innerJoin('conversation.participants', 'participant')
      .innerJoin('participant.user', 'user')
      .where('user.id IN (:...users)', {
        users: [authUser.id, receiver.id],
      })
      .andWhere('conversation.type = :type', {
        type: ConversationType.DIRECT_MESSAGE,
      })
      .groupBy('conversation.id')
      .having('COUNT(DISTINCT user.id) = 2')
      .andHaving(
        `
    (
      SELECT COUNT(*)
      FROM conversation_participants p2
      WHERE p2.conversationId = conversation.id
    ) = 2
  `,
      )
      .getOne();

    if (existingConversation) {
      existingConversation.messages?.sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      );
      return ResponseProvider.getSuccessResponse({
        data: {
          conversation: existingConversation,
        },
      });
    }

    const newConversation = this.conversationRepository.create({});
    const conversation =
      await this.conversationRepository.save(newConversation);

    await this.participantRepo.save(
      this.participantRepo.create([
        {
          user: receiver,
          conversation,
        },
        {
          user: authUser,
          conversation,
        },
      ]),
    );

    return ResponseProvider.getSuccessResponse({
      data: { conversation },
      message: 'Conversation created successfully',
    });
  }

  /**
   * Creates a conversation and sends the first message in the same transaction.
   * @param authUser Authenticated user initiating the conversation
   * @param dto DTO containing receiver ID and initial message content
   */
  async createConversationWithMessage(
    authUser: AuthUser,
    dto: CreateConversationWithMessageDto,
  ) {
    const requestData = dto;

    const receiver = await this.userRepository.findOne({
      where: {
        service_provider: {
          id: dto.receiver_id,
        },
      },
    });

    if (!receiver) {
      throw new BadRequestException('Sorry, receiver account does not exist');
    }

    const conversation = this.conversationRepository.create({});

    await this.conversationRepository.save(conversation);

    const message = this.messageRepository.create({
      message: dto.message,
      sender: authUser,
      conversation,
    });

    await this.messageRepository.save(message);

    if (requestData.message_type === MessageType.ATTACHMENT) {
      const attachments = await Promise.all(
        requestData.attachments.map(async (attachment) => {
          const newAttachment = this.attachmentRepository.create({
            message,
            type: attachment.type,
            file_type: attachment.file_type,
            file_size: attachment.file_size,
            file_name: attachment.file_name,
            file_url: attachment.file_url,
            file_duration: attachment.file_duration,
          });

          await this.attachmentRepository.save(newAttachment);
          return newAttachment;
        }),
      );

      return ResponseProvider.getSuccessResponse({
        data: {
          conversation,
          message: {
            ...message,
            attachments,
          },
        },
      });
    }
    if (requestData.message_type === MessageType.VOICE_NOTE) {
      const voiceNote = this.voiceNoteRepository.create({
        message,
        file_type: requestData.voice_note.file_type,
        file_size: requestData.voice_note.file_size,
        file_name: requestData.voice_note.file_name,
        file_url: requestData.voice_note.file_url,
        file_duration: requestData.voice_note.file_duration,
      });

      await this.voiceNoteRepository.save(voiceNote);
      return ResponseProvider.getSuccessResponse({
        data: {
          conversation,
          message: {
            ...message,
            voice_note: voiceNote,
          },
        },
        message: 'Message sent successfully',
      });
    }

    return ResponseProvider.getSuccessResponse({
      data: { conversation, message },
      message: 'Message sent successfully',
    });
  }
  async sendMessage(
    authUser: AuthUser,
    conversationId: string,
    requestData: SendMessageDto,
  ) {
    const res = await this.findOne(authUser.id, conversationId);
    const { conversation } = res.data;

    const replyMessage = await this.messageRepository.findOne({
      where: {
        id: requestData.reply_to_message_id,
      },
    });

    console.log({message:requestData.message})

    const message = this.messageRepository.create({
      message: requestData.message ?? '',
      conversation,
      type: requestData.message_type,
      sender: authUser,
      reply_to: replyMessage ?? undefined,
    });

    const newMessage  = await this.messageRepository.save(message);

    console.log({message:newMessage})

    if (requestData.message_type === MessageType.ATTACHMENT) {
      const attachments = await Promise.all(
        requestData.attachments.map(async (attachment) => {
          const newAttachment = this.attachmentRepository.create({
            message,
            type: attachment.type,
            file_type: attachment.file_type,
            file_size: attachment.file_size,
            file_name: attachment.file_name,
            file_url: attachment.file_url,
            file_duration: attachment.file_duration,
          });

          await this.attachmentRepository.save(newAttachment);
          return newAttachment;
        }),
      );

      return ResponseProvider.getSuccessResponse({
        data: {
          message: {
            ...message,
            attachments,
          },
        },
      });
    }
    if (requestData.message_type === MessageType.VOICE_NOTE) {
      const voiceNote = this.voiceNoteRepository.create({
        message,
        file_type: requestData.voice_note.file_type,
        file_size: requestData.voice_note.file_size,
        file_name: requestData.voice_note.file_name,
        file_url: requestData.voice_note.file_url,
        file_duration: requestData.voice_note.file_duration,
      });

      const newVoiceNote = await this.voiceNoteRepository.save(voiceNote);
      message.voice_note = newVoiceNote;
      await this.messageRepository.save(message);
      return ResponseProvider.getSuccessResponse({
        data: {
          message: {
            ...message,
            voice_note: voiceNote,
          },
        },
        message: 'Message sent successfully',
      });
    }

    const particpants = conversation.participants;

    for (const participant of particpants) {
      if (participant.user.id == authUser.id || !participant.user) {
        continue;
      }
      this.notificationService
        .createNotification(participant.user, {
          title: conversation.job_offer
            ? 'New Message From Job Offer'
            : 'New Message',
          scope: conversation.job_offer
            ? NotificationScope.JOB_OFFER
            : NotificationScope.MESSAGE,
          message: `You received a new message from ${authUser.firstname}`,
          resource_id: conversation.job_offer
            ? conversation.job_offer.id
            : conversationId,
        })
        .catch((err) => {
          console.error(err);
        });
      continue;
    }

    return ResponseProvider.getSuccessResponse({
      data: { message },
      message: 'Message sent successfully',
    });
  }

  async findAll(userId: string) {
    const conversations = await this.conversationRepository
      .createQueryBuilder('conversation')

      // Filter conversations the user belongs to
      .innerJoin('conversation.participants', 'filterParticipant')
      .innerJoin('filterParticipant.user', 'filterUser')
      .where('filterUser.id = :userId', { userId })

      // Load every participant
      .leftJoinAndSelect('conversation.participants', 'participant')
      .leftJoinAndSelect('participant.user', 'user')

      // Load job offer
      .leftJoinAndSelect('conversation.job_offer', 'jobOffer')

      // Exclude support & job offer chats
      .andWhere('conversation.type != :supportType', {
        supportType: ConversationType.SUPPORT,
      })
      .andWhere('jobOffer.id IS NULL')

      .orderBy('conversation.updated_at', 'DESC')

      .getMany();

    const conversationsWithMeta = await Promise.all(
      conversations.map(async (conversation) => {
        const recipient = conversation.participants.find(
          (participant) => participant.user.id !== userId,
        );

        const [lastMessage, unreadMessages] = await Promise.all([
          this.messageRepository.findOne({
            where: {
              conversation: {
                id: conversation.id,
              },
            },
            relations: {
              sender: true,
              attachments: true,
              voice_note: true,
              call_attempt: true,
            },
            order: {
              created_at: 'DESC',
            },
          }),

          this.messageRepository.count({
            where: {
              conversation: {
                id: conversation.id,
              },
              is_read: false,
              sender: {
                id: Not(userId),
              },
            },
          }),
        ]);

        return {
          ...conversation,
          recipient,
          last_message: lastMessage,
          unread_messages: unreadMessages,
        };
      }),
    );

    return ResponseProvider.getSuccessResponse({
      data: {
        conversations: conversationsWithMeta,
      },
      message: 'Conversations retrieved successfully',
    });
  }

  async getUnreadMessages(userId: string) {
    const unreadMessages = this.messageRepository.count({
      where: {
        sender: {
          id: userId,
        },
        is_read: false,
      },
    });

    return ResponseProvider.getSuccessResponse({
      data: {
        unread_messages: unreadMessages,
      },
      message: 'Unread Messages retrieved successfully',
    });
  }

  async getMessages(userId: string, conversationId: string) {
    const messages = await this.messageRepository.find({
      where: {
        conversation: {
          id: conversationId,
        },
      },
      relations: {
        sender: true,
        attachments: true,
        voice_note: true,
      },
    });

    console.log({messages})

    return ResponseProvider.getSuccessResponse({
      message: 'Messages retrieved successfully',
      data: {
        messages,
      },
    });
  }

  /**
   * Retrieves a single conversation by ID if the user is a participant.
   * @param userId Authenticated user ID
   * @param conversationId ID of the conversation to retrieve
   */
  async findOne(userId: string, conversationId: string) {
    const conversation = await this.conversationRepository
      .createQueryBuilder('conversation')
      // Ensure the authenticated user belongs to the conversation
      .innerJoin('conversation.participants', 'filterParticipant')
      .innerJoin('filterParticipant.user', 'filterUser')
      .where('conversation.id = :conversationId', { conversationId })
      .andWhere('filterUser.id = :userId', { userId })

      // Load all participants
      .leftJoinAndSelect('conversation.participants', 'participant')
      .leftJoinAndSelect('participant.user', 'user')

      // Load conversation settings
      .leftJoinAndSelect('conversation.muted_conversation', 'mutedConversation')
      .leftJoinAndSelect(
        'conversation.pinned_conversation',
        'pinnedConversation',
      )
      .leftJoinAndSelect(
        'conversation.blocked_conversation',
        'blockedConversation',
      )

      // Load messages and their relations
      .leftJoinAndSelect('conversation.messages', 'message')
      .leftJoinAndSelect('conversation.job_offer', 'jobOffer')
      .leftJoinAndSelect('message.sender', 'sender')
      .leftJoinAndSelect('message.attachments', 'attachment')
      .leftJoinAndSelect('message.voice_note', 'voiceNote')
      .leftJoinAndSelect('message.call_attempt', 'callAttempt')

      .orderBy('message.created_at', 'ASC')

      .getOne();

    if (!conversation) {
      throw new NotFoundException(
        ResponseProvider.generateFailedResponse('No conversation found'),
      );
    }

    const recipient =
      conversation.type === ConversationType.DIRECT_MESSAGE
        ? conversation.participants.find(
            (participant) => participant.user.id !== userId,
          )
        : null;

    return ResponseProvider.getSuccessResponse({
      data: {
        conversation: {
          ...conversation,
          recipient,
        },
      },
      message: 'Conversation retrieved successfully',
    });
  }
  async getSupportConversation(userId: string) {
    const conversation = await this.conversationRepository.findOne({
      where: [
        {
          status: ConversationStatus.OPEN,
          type: ConversationType.SUPPORT,
        },
      ],
      relations: {
        messages: {
          call_attempt: true,
          sender: true,
          attachments: true,
          voice_note: true,
        },
      },
    });

    if (!conversation) {
      const user = await this.userRepository.findOne({
        where: {
          id: userId,
        },
      });
      if (!user)
        throw new UnauthorizedException(
          ResponseProvider.getFailedResponse({
            message: 'Sorry you are not logged in',
          }),
        );
      const newSupportConversation = this.conversationRepository.create({
        type: ConversationType.SUPPORT,
      });

      const supportConversation = await this.conversationRepository.save(
        newSupportConversation,
      );
      return ResponseProvider.getSuccessResponse({
        message: 'Support message created successfully',
        data: {
          conversation: {
            ...supportConversation,
            receiver: {
              id: v4(),
              firstname: 'Lokson',
              lastname: 'Support',
              phone_number: '',
              country: '',
              profile_picture:
                'https://nectere-storage.b-cdn.net/uploads/8dfa93bc-692a-4172-bf2a-ef9163d1cfd2_1762079515947_avatar-stats.png',
            },
          },
        },
      });
    }

    conversation.messages.sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );

    const conversationData = {
      ...conversation,
      receiver: {
        id: v4(),
        firstname: 'Lokson',
        lastname: 'Support',
        phone_number: '',
        country: '',
        profile_picture:
          'https://nectere-storage.b-cdn.net/uploads/8dfa93bc-692a-4172-bf2a-ef9163d1cfd2_1762079515947_avatar-stats.png',
      },
    };

    return ResponseProvider.getSuccessResponse({
      data: { conversation: conversationData },
      message: 'Conversation retrieved successfully',
    });
  }
  async closeSupportConversation(userId: string, id: string) {
    const conversation = await this.conversationRepository.findOne({
      where: [
        {
          status: ConversationStatus.OPEN,
          type: ConversationType.SUPPORT,
          id,
        },
      ],
      relations: {
        messages: {
          call_attempt: true,
          sender: true,
          attachments: true,
          voice_note: true,
        },
      },
    });

    if (!conversation) {
      throw new NotFoundException(
        ResponseProvider.getFailedResponse({
          message: 'Support Conversation does not exist',
        }),
      );
    }

    conversation.status = ConversationStatus.CLOSED;

    await this.conversationRepository.save(conversation);

    return ResponseProvider.getSuccessResponse({
      data: { conversation },
      message: 'Conversation closed successfully',
    });
  }
  async deleteConversation(userId: string, conversationId: string) {
    await this.findOne(userId, conversationId);

    await this.messageRepository.delete({
      conversation: {
        id: conversationId,
      },
    });
    await this.conversationRepository.delete({
      id: conversationId,
    });

    return ResponseProvider.getSuccessResponse({
      data: { conversationId },
      message: 'Conversation deleted successfully',
    });
  }
  async updateConversation(
    authUser: AuthUser,
    conversationId: string,
    updateConversationDto: UpdateConversationDto,
  ) {
    const res = await this.findOne(authUser.id, conversationId);

    const { conversation } = res.data;

    if (updateConversationDto.action === ConversationAction.BLOCK) {
      const blockedConversation = await this.blockedConversationRepo.findOne({
        where: {
          conversation: { id: conversation.id },
          blocked_by: { id: authUser.id },
        },
      });
      if (blockedConversation)
        throw new BadRequestException(
          'Sorry this conversation is already blocked please try to unblock',
        );
      const newBlockedConversation = this.blockedConversationRepo.create({
        conversation,
        blocked_by: authUser,
      });
      await this.blockedConversationRepo.save(newBlockedConversation);
    }
    if (updateConversationDto.action === ConversationAction.UNBLOCK) {
      const blockedConversation = await this.blockedConversationRepo.findOne({
        where: {
          conversation: { id: conversation.id },
          blocked_by: { id: authUser.id },
        },
      });
      if (!blockedConversation)
        throw new BadRequestException(
          'Sorry you cannot unblock a conversation that has not been blocked',
        );
      await this.blockedConversationRepo.delete({
        conversation: {
          id: conversationId,
        },
      });
    }
    if (updateConversationDto.action === ConversationAction.MUTE) {
      const muted = await this.mutedConversationRepo.findOne({
        where: {
          conversation: { id: conversation.id },
          muted_by: { id: authUser.id },
        },
      });
      if (muted)
        throw new BadRequestException(
          'Sorry this conversation is already muted please try to unmute',
        );
      const newMutedConversation = this.mutedConversationRepo.create({
        conversation,
        muted_by: authUser,
      });
      await this.mutedConversationRepo.save(newMutedConversation);
    }
    if (updateConversationDto.action === ConversationAction.UNMUTE) {
      const mutedConversation = await this.mutedConversationRepo.findOne({
        where: {
          conversation: { id: conversation.id },
          muted_by: { id: authUser.id },
        },
      });
      if (!mutedConversation)
        throw new BadRequestException(
          'Sorry this conversation is not muted please try to mute',
        );
      await this.mutedConversationRepo.delete({
        conversation: {
          id: conversationId,
        },
      });
    }
    if (updateConversationDto.action === ConversationAction.PIN) {
      const pinnedConversation =
        await this.pinnedConversationRepository.findOne({
          where: {
            conversation: { id: conversation.id },
            pinned_by: { id: authUser.id },
          },
        });
      if (pinnedConversation)
        throw new BadRequestException(
          'Sorry this conversation is already pinned please try to unpin',
        );
      const newPinnedConversation = this.pinnedConversationRepository.create({
        conversation,
        pinned_by: authUser,
      });
      await this.pinnedConversationRepository.save(newPinnedConversation);
    }
    if (updateConversationDto.action === ConversationAction.UNPIN) {
      const pinnedConversation =
        await this.pinnedConversationRepository.findOne({
          where: {
            conversation: { id: conversation.id },
            pinned_by: { id: authUser.id },
          },
        });
      if (!pinnedConversation)
        throw new BadRequestException(
          'Sorry this conversation is not pinned please try to pin',
        );
      await this.pinnedConversationRepository.delete({
        conversation: { id: conversationId },
      });
    }

    return ResponseProvider.getSuccessResponse({
      data: { conversationId },
      message: 'Conversation updated successfully',
    });
  }
}
