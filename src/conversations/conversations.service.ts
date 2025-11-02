/* eslint-disable prettier/prettier */
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  CreateConversationDto,
  CreateConversationWithMessageDto,
} from './dto/create-conversation.dto';
import { UserEntity } from 'src/entities/user.entity';
import { ConversationEntity } from 'src/entities/conversations.entity';
import { MessageEntity } from 'src/entities/messages.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import { AuthUser, ConversationAction, ConversationStatus, ConversationType, MessageType } from 'src/types';
import { UpdateConversationDto } from './dto/update-conversation.dto';
import { MutedConversationEntity } from 'src/entities/muted_conversations.entity';
import { BlockedConversationEntity } from 'src/entities/blocked_conversations.entity';
import { PinnedConversationEntity } from 'src/entities/pinned_conversations.entity';
import { MessageAttachmentEntity } from 'src/entities/attachments.entity';
import { MessageVoiceNoteEntity } from 'src/entities/voice_notes.entity';
import { SendMessageDto } from './dto/send-message.dto';
import { v4 } from 'uuid';

@Injectable()
export class ConversationsService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,

    @InjectRepository(ConversationEntity)
    private readonly conversationRepository: Repository<ConversationEntity>,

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
  ) {}

  /**
   * Creates a new conversation between the authenticated user and a receiver.
   * @param authUser Authenticated user initiating the conversation
   * @param dto DTO containing the receiver's ID
   */
  async create(authUser: AuthUser, dto: CreateConversationDto) {
    const receiver = await this.userRepository.findOne({
      where: { id: dto.receiver_id },
    });
    const existingConversation = await this.conversationRepository.findOne({
      where: {
        receiver: {
          id: dto.receiver_id,
        },
        initiator: {
          id: authUser.id,
        },
      },
      relations: {
        muted_conversation: true,
        pinned_conversation: true,
        blocked_conversation: true,
        initiator: true,
        receiver: true,
        messages: {
          call_attempt: true,
          sender: true,
          attachments: true,
          voice_note: true,
          receiver: true,
        },
      },
    });

    if (!receiver) {
      throw new BadRequestException('Sorry, receiver account does not exist');
    }

    if (existingConversation) {
      existingConversation.messages.sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      );
      return ResponseProvider.getSuccessResponse({
        data: {
          conversation: existingConversation,
        },
      });
    }

    const conversation = this.conversationRepository.create({
      initiator: authUser,
      receiver,
    });

    conversation.messages = [];
    await this.conversationRepository.save(conversation);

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
      where: { id: dto.receiver_id },
    });

    if (!receiver) {
      throw new BadRequestException('Sorry, receiver account does not exist');
    }

    const conversation = this.conversationRepository.create({
      initiator: authUser,
      receiver,
    });

    await this.conversationRepository.save(conversation);

    const message = this.messageRepository.create({
      message: dto.message,
      sender: authUser,
      conversation,
      receiver,
    });

    await this.messageRepository.save(message);

    if (requestData.message_type === MessageType.ATTACHMENT) {
      const attachments = await Promise.all(
        requestData.attachments.map(async (attachment) => {
          const newAttachment = this.attachmentRepository.create({
            message,
            type: attachment.attachment_type,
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

    const message = this.messageRepository.create({
      message: requestData.message ?? '',
      conversation,
      type: requestData.message_type,
      sender: authUser,
      reply_to: replyMessage ?? undefined,
      receiver:
        conversation.initiator.id == authUser.id
          ? conversation.receiver
          : conversation.initiator,
    });

    await this.messageRepository.save(message);

    if (requestData.message_type === MessageType.ATTACHMENT) {
      const attachments = await Promise.all(
        requestData.attachments.map(async (attachment) => {
          const newAttachment = this.attachmentRepository.create({
            message,
            type: attachment.attachment_type,
            file_type: attachment.file_type,
            file_size: attachment.file_size,
            file_name: attachment.file_name,
            file_url: attachment.file_url,
            file_duration: attachment.file_duration,
          });

          console.log({ newAttachment });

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

    return ResponseProvider.getSuccessResponse({
      data: { message },
      message: 'Message sent successfully',
    });
  }

  /**
   * Retrieves all active conversations involving the authenticated user.
   * @param userId Authenticated user ID
   */
  async findAll(userId: string) {
    const conversationList = await this.conversationRepository.find({
      where: [{ initiator: { id: userId } }, { receiver: { id: userId } }],
      relations: {
        initiator: {
          worker_profile: true,
          client_profile: true,
          contractor_profile: true,
        },
        receiver: {
          worker_profile: true,
          client_profile: true,
          contractor_profile: true,
        },
        messages: true,
        job_offer: true,
      },
    });



    const conversations = conversationList
      .filter((conversation) => !conversation.job_offer)
      .filter((conversation) => conversation.type != ConversationType.SUPPORT)
      .map((conversation) => {
        const sortedMessages = [...conversation.messages].sort((a, b) => {
          const dateA = new Date(a.created_at);
          const dateB = new Date(b.created_at);
          return dateB.getTime() - dateA.getTime(); // swap A and B
        });

        const unreadMessages = conversation.messages.filter(
          (message) => !message.is_read,
        );

        const last_message =
          sortedMessages.length > 0 ? sortedMessages[0] : null;

        if(conversation.type == ConversationType.ISSUE){
          return {
            ...conversation,
            receiver:{
              id: v4(),
              firstname: "Nectere",
              lastname: "Support",
              phone_number: "",
              country: "",
              profile_picture: "https://nectere-storage.b-cdn.net/uploads/8dfa93bc-692a-4172-bf2a-ef9163d1cfd2_1762079515947_avatar-stats.png"
            }
          }
        }

        return {
          ...conversation,
          receiver: {
            ...(conversation.receiver.client_profile ??
              conversation.receiver.worker_profile ??
              conversation.receiver.contractor_profile),
            id: conversation.receiver.id,
          },
          initiator: {
            ...(conversation.initiator.client_profile ??
              conversation.initiator.worker_profile ??
              conversation.initiator.contractor_profile),
            id: conversation.initiator.id,
          },
          last_message,
          unread_messages: unreadMessages.length,
        };
      });

    return ResponseProvider.getSuccessResponse({
      data: { conversations },
      message: 'Conversations retrieved successfully',
    });
  }

  /**
   * Retrieves a single conversation by ID if the user is a participant.
   * @param userId Authenticated user ID
   * @param conversationId ID of the conversation to retrieve
   */
  async findOne(userId: string, conversationId: string) {
    const conversation = await this.conversationRepository.findOne({
      where: [
        {
          id: conversationId,
          initiator: {
            id: userId,
          },
        },
        {
          id: conversationId,
          receiver: {
            id: userId,
          },
        },
      ],
      relations: {
        muted_conversation: true,
        pinned_conversation: true,
        blocked_conversation: true,
        initiator: true,
        receiver: true,
        messages: {
          call_attempt: true,
          sender: true,
          attachments: true,
          voice_note: true,
          receiver: true,
        },
      },
    });

    if (!conversation) {
      throw new NotFoundException('No conversation found');
    }

    conversation.messages.sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );

    if (
      conversation.initiator?.id != userId &&
      conversation.receiver?.id != userId
    ) {
      throw new UnauthorizedException(
        'Sorry you can not chat in this conversation',
      );
    }

    const conversationData = {
      ...conversation,

    };

    return ResponseProvider.getSuccessResponse({
      data: { conversation: conversationData },
      message: 'Conversation retrieved successfully',
    });
  }
  async getSupportConversation(userId: string) {
    const conversation = await this.conversationRepository.findOne({
      where: [
        {
          status:ConversationStatus.OPEN,
          type:ConversationType.SUPPORT,
          initiator: {
            id: userId,
          },
        },
      ],
      relations: {

        initiator: true,
        receiver: true,
        messages: {
          call_attempt: true,
          sender: true,
          attachments: true,
          voice_note: true,
          receiver: true,
        },
      },
    });

    if (!conversation) {
      const user = await this.userRepository.findOne({
        where:{
          id:userId
        }
      })
      if(!user) throw new UnauthorizedException(ResponseProvider.getFailedResponse({
        message:"Sorry you are not logged in"
      }))
      const newSupportConversation = this.conversationRepository.create({
        initiator:user,
        type:ConversationType.SUPPORT
      })

      const supportConversation = await this.conversationRepository.save(newSupportConversation)
      return ResponseProvider.getSuccessResponse({
        message:"Support message created successfully",
        data:{
          conversation:{
            ...supportConversation,
            receiver:{
              id: v4(),
              firstname: "Nectere",
              lastname: "Support",
              phone_number: "",
              country: "",
              profile_picture: "https://nectere-storage.b-cdn.net/uploads/8dfa93bc-692a-4172-bf2a-ef9163d1cfd2_1762079515947_avatar-stats.png"
            }
          }
        }
      })

    }

    conversation.messages.sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );

    if (
      conversation.initiator?.id != userId
    ) {
      throw new UnauthorizedException(
        'Sorry you can not chat in this conversation',
      );
    }

    const conversationData = {
      ...conversation,
      receiver:{
              id: v4(),
              firstname: "Nectere",
              lastname: "Support",
              phone_number: "",
              country: "",
              profile_picture: "https://nectere-storage.b-cdn.net/uploads/8dfa93bc-692a-4172-bf2a-ef9163d1cfd2_1762079515947_avatar-stats.png"
            }
    };

    return ResponseProvider.getSuccessResponse({
      data: { conversation: conversationData },
      message: 'Conversation retrieved successfully',
    });
  }
  async closeSupportConversation(userId: string,id:string) {
    const conversation = await this.conversationRepository.findOne({
      where: [
        {
          status:ConversationStatus.OPEN,
          type:ConversationType.SUPPORT,
          id,
          initiator: {
            id: userId,
          },
        },
      ],
      relations: {

        initiator: true,
        receiver: true,
        messages: {
          call_attempt: true,
          sender: true,
          attachments: true,
          voice_note: true,
          receiver: true,
        },
      },
    });

    if (!conversation) {
     throw new NotFoundException(ResponseProvider.getFailedResponse({
      message:"Support Conversation does not exist"
     }))
    }

    conversation.status = ConversationStatus.CLOSED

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
