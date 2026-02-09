import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { AdminListQueryDto, CreateAdminDto } from './dto/create-admin.dto';
import { ResponseProvider } from 'src/providers/response.provider';
import { AccountType, AdminRole, UserStatus } from 'src/types';
import generator from 'generate-password-ts';
import { AdminPermissionEntity } from 'src/entities/permissions.entity';
import { AdminProfileEntity } from 'src/entities/admin.entity';
import { ADMIN_PERMISSION_PRESETS } from 'src/schemas/permissions.schema';
import { MailProvider } from 'src/providers/mailer.provider';
import { MailTemplateProvider } from 'src/providers/mailer-template.provider';

@Injectable()
export class AdminsService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    @InjectRepository(AdminPermissionEntity)
    private readonly permissionsRepo: Repository<AdminPermissionEntity>,
    @InjectRepository(AdminProfileEntity)
    private readonly adminProfileRepo: Repository<AdminProfileEntity>,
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

    const admins = rows.map((user) => {
      console.log({ user });

      return {
        id: user.id,
        email: user.email,
        email_verified: user.email_verified,
        status: user.status,
        permissions: user.permissions, // ✅ source of truth
        created_at: user.created_at,
        profile: {
          firstname: user.admin_profile?.firstname,
          lastname: user.admin_profile?.lastname,
          role: user.admin_profile?.role,
          profile_picture: user.admin_profile.profile_picture,
        },
      };
    });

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

  async createAdmin(createAdminDto: CreateAdminDto) {
    // Prevent root admin creation
    if (createAdminDto.role === AdminRole.ROOT_ADMIN) {
      throw new BadRequestException(
        ResponseProvider.getFailedResponse({
          message: 'Cannot create a root admin',
        }),
      );
    }

    const existingAdmin = await this.userRepo.findOne({
      where: {
        email: createAdminDto.email,
        account_type: AccountType.ADMIN,
      },
    });

    if (existingAdmin) {
      throw new BadRequestException(
        ResponseProvider.getFailedResponse({
          message: 'This email is already in use',
        }),
      );
    }

    // Generate temporary password
    const generatedPassword = generator.generate({
      length: 8,
      numbers: true,
    });

    const adminUser = this.userRepo.create({
      email: createAdminDto.email,
      password: generatedPassword, // entity handles hashing
      password_changed: false,
      email_verified: true,
      status: UserStatus.ACTIVE,
      account_type: AccountType.ADMIN,
    });

    const savedAdminUser = await this.userRepo.save(adminUser);

    // 2️⃣ Create admin profile
    const adminProfile = this.adminProfileRepo.create({
      firstname: createAdminDto.firstname,
      lastname: createAdminDto.lastname,
      phone_number: createAdminDto.phone_number,
      role: createAdminDto.role,
      user: savedAdminUser,
    });

    await this.adminProfileRepo.save(adminProfile);

    const rolePermissions = ADMIN_PERMISSION_PRESETS[createAdminDto.role];

    await this.permissionsRepo.save(
      rolePermissions.base.map((item) =>
        this.permissionsRepo.create({
          module: item.module,
          actions: item.actions,
          user: savedAdminUser,
        }),
      ),
    );

    const mailTemplate = MailTemplateProvider.welcomeAdmin({
      firstname: createAdminDto.firstname,
      email: createAdminDto.email,
      temporaryPassword: generatedPassword,
      loginUrl: 'https://nectere-admin.vercel.app',
    });

    void MailProvider.sendMail({
      to: createAdminDto.email,
      subject: 'Welcome to Nectere Admin Panel',
      html: mailTemplate,
    }).catch((err) => {
      console.error(`Failed to send admin welcome email: ${err}`);
    });

    return ResponseProvider.getSuccessResponse({
      message: 'Admin added successfully',
      data: {
        admin: savedAdminUser,
      },
    });
  }
}
