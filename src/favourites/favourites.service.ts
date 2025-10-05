import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateFavouriteDto } from './dto/create-favourite.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { FavouriteEntity } from 'src/entities/favourites.entity';
import { Repository } from 'typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { ResponseProvider } from 'src/providers/response.provider';

@Injectable()
export class FavouritesService {
  constructor(
    @InjectRepository(FavouriteEntity)
    private favouriteRepo: Repository<FavouriteEntity>,
    @InjectRepository(UserEntity)
    private usersRepo: Repository<UserEntity>,
  ) {}

  async create(userId: string, createFavouriteDto: CreateFavouriteDto) {
    const sender = await this.usersRepo.findOne({ where: { id: userId } });
    if (!sender) {
      throw new UnauthorizedException(
        ResponseProvider.getFailedResponse({
          message: 'Sorry you are not logged in',
        }),
      );
    }

    const receiver = await this.usersRepo.findOne({
      where: { id: createFavouriteDto.user_id },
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
          message: `You can't add yourself to a favourite list`,
        }),
      );
    }

    const exists = await this.favouriteRepo.exist({
      where: {
        sender: { id: userId },
        receiver: { id: receiver.id },
      },
    });

    if (exists) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message: `This user has already been added to your favourite list`,
        }),
      );
    }

    const newFavourite = this.favouriteRepo.create({
      sender,
      receiver,
    });

    await this.favouriteRepo.save(newFavourite);

    return ResponseProvider.getSuccessResponse({
      message: `User successfully added to favourite list`,
      data: {
        user_id: createFavouriteDto.user_id,
      },
    });
  }

  async findAll(userId: string) {
    const favourites = await this.favouriteRepo.find({
      where: { sender: { id: userId } },
      relations: { receiver: true },
      order: { updated_at: 'DESC' },
    });

    return ResponseProvider.getSuccessResponse({
      message: 'Favourites retrieved successfully',
      data: { favourites },
    });
  }

  async remove(userId: string, receiverId: string) {
    const result = await this.favouriteRepo.delete({
      sender: { id: userId },
      receiver: { id: receiverId },
    });

    if (result.affected === 0) {
      throw new BadRequestException(
        ResponseProvider.getFailedResponse({
          message: 'Favourite does not exist',
        }),
      );
    }

    return ResponseProvider.getSuccessResponse({
      message: 'Favourite removed successfully',
      data: { user_id: receiverId },
    });
  }
}
