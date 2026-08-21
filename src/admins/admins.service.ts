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
import { AdminRole, UserStatus, UserType } from 'src/types';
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
      .where('user.user_type = :type', {
        type: UserType.ADMIN,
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

    const [admins, total] = await qb.getManyAndCount();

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
    const admin = await this.userRepo.findOne({
      where: {
        id,
        user_type: UserType.ADMIN,
      },
      relations: {
        admin_profile: true,
      },
    });

    if (!admin) {
      throw new NotFoundException(
        ResponseProvider.getFailedResponse({
          message: 'Admin not found',
        }),
      );
    }

    return ResponseProvider.getSuccessResponse({
      message: 'Admin retrieved successfully',
      data: {
        admin,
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
        user_type: UserType.ADMIN,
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
      user_type: UserType.ADMIN,
      firstname: createAdminDto.firstname,
      lastname: createAdminDto.lastname,
      phone_number: createAdminDto.phone_number,
    });

    const savedAdminUser = await this.userRepo.save(adminUser);

    // 2️⃣ Create admin profile
    const adminProfile = this.adminProfileRepo.create({
      role: createAdminDto.role,
      user: savedAdminUser,
    });

    const admin = await this.adminProfileRepo.save(adminProfile);

    const rolePermissions = ADMIN_PERMISSION_PRESETS[createAdminDto.role];

    await this.permissionsRepo.save(
      rolePermissions.base.map((item) =>
        this.permissionsRepo.create({
          module: item.module,
          actions: item.actions,
          admin,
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
