import { BlockedUsersEntity } from './../entities/block_users.entity';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateBlockedUserDto } from './dto/create-blocked_user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { Repository } from 'typeorm';
import { ResponseProvider } from 'src/providers/response.provider';

@Injectable()
export class BlockedUsersService {
  constructor(
    @InjectRepository(UserEntity)
    private usersRepo: Repository<UserEntity>,
    @InjectRepository(BlockedUsersEntity)
    private blockedUsersRepo: Repository<BlockedUsersEntity>,
  ) {}

  async create(userId: string, createBlockedUserDto: CreateBlockedUserDto) {
    const sender = await this.usersRepo.findOne({ where: { id: userId } });
    if (!sender) {
      throw new UnauthorizedException(
        ResponseProvider.getFailedResponse({
          message: 'Sorry you are not logged in',
        }),
      );
    }

    const receiver = await this.usersRepo.findOne({
      where: { id: createBlockedUserDto.user_id },
    });
    if (!receiver) {
      throw new BadRequestException(
        ResponseProvider.getFailedResponse({
          message: 'User does not exist',
        }),
      );
    }

    if (receiver.id === userId) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message: `You can't block yourself`,
        }),
      );
    }

    const exists = await this.blockedUsersRepo.exist({
      where: {
        sender: { id: userId },
        receiver: { id: receiver.id },
      },
    });

    if (exists) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message: 'This user is already blocked',
        }),
      );
    }

    const blockedUser = this.blockedUsersRepo.create({
      sender: sender,
      receiver: receiver,
    });

    await this.blockedUsersRepo.save(blockedUser);

    return ResponseProvider.getSuccessResponse({
      message: `User successfully added to blocked list`,
      data: { user_id: createBlockedUserDto.user_id },
    });
  }

  async findAll(userId: string) {
    const blockedUsers = await this.blockedUsersRepo.find({
      where: { sender: { id: userId } },
      relations: { sender: true },
      order: { updated_at: 'DESC' },
    });

    return ResponseProvider.getSuccessResponse({
      message: 'Blocked users retrieved successfully',
      data: { blockedUsers },
    });
  }

  async remove(userId: string, blockedUserId: string) {
    const result = await this.blockedUsersRepo.delete({
      sender: { id: userId },
      receiver: { id: blockedUserId },
    });

    if (result.affected === 0) {
      throw new BadRequestException(
        ResponseProvider.getFailedResponse({
          message: 'User is not blocked',
        }),
      );
    }

    return ResponseProvider.getSuccessResponse({
      message: 'User unblocked successfully',
      data: { user_id: blockedUserId },
    });
  }
}
