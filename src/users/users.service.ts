import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { UserListQueryDto } from './dto/create-user.dto';
import { ResponseProvider } from 'src/providers/response.provider';
import { UserType } from 'src/types';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
  ) {}

  async findAll(query: UserListQueryDto) {
    const page = query.page;
    const limit = query.limit;
    const skip = (page - 1) * limit;
    const search = query.search?.trim();

    const qb = this.userRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.client_profile', 'client_profile')
      .leftJoinAndSelect('user.contractor_profile', 'contractor_profile')
      .leftJoinAndSelect('user.worker_profile', 'worker_profile')
      .leftJoinAndSelect('user.kyc', 'kyc')
      .where('user.account_type != :admin', {
        admin: UserType.ADMIN,
      });

    if (search) {
      const parts = search.split(/\s+/).filter(Boolean);

      // 🔹 MULTI WORD → firstname + lastname OR lastname + firstname
      if (parts.length > 1) {
        const first = parts[0];
        const last = parts.slice(1).join(' ');

        qb.andWhere(
          `
        (
          (
            LOWER(client_profile.firstname) LIKE LOWER(:first)
            AND LOWER(client_profile.lastname) LIKE LOWER(:last)
          )
          OR (
            LOWER(client_profile.firstname) LIKE LOWER(:last)
            AND LOWER(client_profile.lastname) LIKE LOWER(:first)
          )
          OR (
            LOWER(contractor_profile.firstname) LIKE LOWER(:first)
            AND LOWER(contractor_profile.lastname) LIKE LOWER(:last)
          )
          OR (
            LOWER(contractor_profile.firstname) LIKE LOWER(:last)
            AND LOWER(contractor_profile.lastname) LIKE LOWER(:first)
          )
          OR (
            LOWER(worker_profile.firstname) LIKE LOWER(:first)
            AND LOWER(worker_profile.lastname) LIKE LOWER(:last)
          )
          OR (
            LOWER(worker_profile.firstname) LIKE LOWER(:last)
            AND LOWER(worker_profile.lastname) LIKE LOWER(:first)
          )
        )
        `,
          {
            first: `%${first}%`,
            last: `%${last}%`,
          },
        );
      }

      // 🔹 SINGLE WORD → email OR firstname OR lastname
      else {
        qb.andWhere(
          `
        (
          LOWER(user.email) LIKE LOWER(:search)
          OR LOWER(client_profile.firstname) LIKE LOWER(:search)
          OR LOWER(client_profile.lastname) LIKE LOWER(:search)
          OR LOWER(contractor_profile.firstname) LIKE LOWER(:search)
          OR LOWER(contractor_profile.lastname) LIKE LOWER(:search)
          OR LOWER(worker_profile.firstname) LIKE LOWER(:search)
          OR LOWER(worker_profile.lastname) LIKE LOWER(:search)
        )
        `,
          { search: `%${search}%` },
        );
      }
    }

    qb.skip(skip).take(limit).orderBy('user.created_at', 'DESC');

    const [users, total] = await qb.getManyAndCount();

    const totalPages = Math.ceil(total / limit);

    return ResponseProvider.getSuccessResponse({
      message: 'Users retrieved successfully',
      data: {
        users,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
      },
    });
  }

  async findOne(id: string) {
    const user = await this.userRepo.findOne({
      where: {
        id,
        user_type: Not(UserType.ADMIN),
      },
      relations: {
        service_provider: {
          skills: true,
          licenses: true,
        },
        kyc: true,
      },
    });

    if (!user) {
      throw new NotFoundException(
        ResponseProvider.getFailedResponse({
          message: 'User not found',
        }),
      );
    }

    return ResponseProvider.getSuccessResponse({
      message: 'User retrieved successfully',
      data: {
        user,
      },
    });
  }
}
