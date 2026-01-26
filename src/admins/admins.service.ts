import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { AdminListQueryDto } from './dto/create-admin.dto';
import { ResponseProvider } from 'src/providers/response.provider';
import { AccountType, AdminRole } from 'src/types';

@Injectable()
export class AdminsService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
  ) {}

  async findAll(query: AdminListQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;
    const search = query.search?.trim();

    const qb = this.userRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.admin_profile', 'admin')
      .where('user.account_type = :type', {
        type: AccountType.ADMIN,
      })
      .andWhere('admin.role != :root', {
        root: AdminRole.ROOT_ADMIN,
      });

    if (search) {
      const parts = search.split(/\s+/).filter(Boolean);

      // 🔹 MULTI WORD SEARCH
      if (parts.length > 1) {
        const first = parts[0];
        const last = parts.slice(1).join(' ');

        qb.andWhere(
          `
          (
            (LOWER(admin.firstname) LIKE LOWER(:first) AND LOWER(admin.lastname) LIKE LOWER(:last))
            OR
            (LOWER(admin.firstname) LIKE LOWER(:last) AND LOWER(admin.lastname) LIKE LOWER(:first))
          )
        `,
          {
            first: `%${first}%`,
            last: `%${last}%`,
          },
        );
      }
      // 🔹 SINGLE WORD SEARCH
      else {
        qb.andWhere(
          `
          (
            LOWER(user.email) LIKE LOWER(:search)
            OR LOWER(admin.firstname) LIKE LOWER(:search)
            OR LOWER(admin.lastname) LIKE LOWER(:search)
          )
        `,
          { search: `%${search}%` },
        );
      }
    }

    qb.orderBy('user.created_at', 'DESC').skip(skip).take(limit);

    const [rows, total] = await qb.getManyAndCount();

    const admins = rows.map((user) => ({
      id: user.id,
      email: user.email,
      email_verified: user.email_verified,
      status: user.status,
      permissions: user.permissions, // ✅ source of truth
      created_at: user.created_at,
      admin_profile: {
        firstname: user.admin_profile?.firstname,
        lastname: user.admin_profile?.lastname,
        role: user.admin_profile?.role,
      },
    }));

    const totalPages = Math.ceil(total / limit);

    return ResponseProvider.getSuccessResponse({
      message: 'Admins retrieved successfully',
      data: {
        admins,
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
        account_type: AccountType.ADMIN,
      },
      relations: {
        admin_profile: true,
      },
    });

    if (!user) {
      throw new NotFoundException(
        ResponseProvider.getFailedResponse({
          message: 'Admin not found',
        }),
      );
    }

    return ResponseProvider.getSuccessResponse({
      message: 'Admin retrieved successfully',
      data: {
        admin: {
          id: user.id,
          email: user.email,
          email_verified: user.email_verified,
          status: user.status,
          permissions: user.permissions, // ✅ here too
          created_at: user.created_at,
          admin_profile: {
            firstname: user.admin_profile?.firstname,
            lastname: user.admin_profile?.lastname,
            role: user.admin_profile?.role,
          },
        },
      },
    });
  }
}
