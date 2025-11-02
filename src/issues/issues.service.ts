import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateIssueDto } from './dto/create-issue.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { IssueEntity } from 'src/entities/issues.entity';
import { Repository } from 'typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { MessageEntity } from 'src/entities/messages.entity';
import { MessageAttachmentEntity } from 'src/entities/attachments.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import { ConversationEntity } from 'src/entities/conversations.entity';
import { ConversationType, MessageType } from 'src/types';

@Injectable()
export class IssuesService {
  constructor(
    @InjectRepository(IssueEntity)
    private issueRepo: Repository<IssueEntity>,
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
    @InjectRepository(ConversationEntity)
    private conversationRepo: Repository<ConversationEntity>,
    @InjectRepository(MessageEntity)
    private messageRepo: Repository<MessageEntity>,
    @InjectRepository(MessageAttachmentEntity)
    private messageAttachmentRepo: Repository<MessageAttachmentEntity>,
  ) {}

  async create(userId: string, createIssueDto: CreateIssueDto) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
    });

    if (!user)
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message: 'Sorry you are not logged in',
        }),
      );

    const newIssue = this.issueRepo.create({
      description: createIssueDto.description,
      type: createIssueDto.type,
      user,
    });

    const issue = await this.issueRepo.save(newIssue);

    const conversationData = this.conversationRepo.create({
      initiator: user,
      issue,
      type: ConversationType.SUPPORT,
    });

    const conversation = await this.conversationRepo.save(conversationData);

    const newMessage = this.messageRepo.create({
      conversation,
      type: createIssueDto.attachments.length
        ? MessageType.ATTACHMENT
        : MessageType.TEXT,
      message: createIssueDto.description,
    });

    const message = await this.messageRepo.save(newMessage);

    const messageAttachments = createIssueDto.attachments.map((item) => {
      return this.messageAttachmentRepo.create({
        ...item,
        message,
      });
    });

    await this.messageAttachmentRepo.save(messageAttachments);

    return ResponseProvider.getSuccessResponse({
      message: 'Issue created successfully',
      data: {
        issue,
      },
    });
  }

  async findAll(userId: string) {
    const issues = await this.issueRepo.find({
      where: {
        user: {
          id: userId,
        },
      },
      relations: {
        conversation: true,
      },
    });

    return ResponseProvider.getSuccessResponse({
      message: 'Issues Retrieved Successfully',
      data: {
        issues,
      },
    });
  }

  async findOne(userId: string, id: string) {
    const issue = await this.issueRepo.findOne({
      where: {
        id,
        user: {
          id: userId,
        },
      },
      relations: {
        conversation: {
          messages: {
            attachments: true,
          },
        },
      },
    });

    if (!issue) {
      throw new NotFoundException(
        ResponseProvider.getFailedResponse({
          message: 'Sorry could not find issue',
        }),
      );
    }

    return ResponseProvider.getSuccessResponse({
      message: 'Issues Retrieved Successfully',
      data: {
        issue,
      },
    });
  }
}
