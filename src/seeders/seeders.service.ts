import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ENVIRONMENT } from 'src/config/env.config';
import { AdminProfileEntity } from 'src/entities/admin.entity';
import { AdminPermissionEntity } from 'src/entities/permissions.entity';
import { UserEntity } from 'src/entities/user.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import { ADMIN_PERMISSION_PRESETS } from 'src/schemas/permissions.schema';
import { AdminRole, UserStatus, UserType } from 'src/types';

@Injectable()
export class SeedersService {
  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
  ) {}

  async seedAdmin() {
    const existingAdmin = await this.userRepo.findOne({
      where: {
        admin_profile: {
          role: AdminRole.ROOT_ADMIN,
        },
      },
    });

    if (existingAdmin) {
      throw new BadRequestException(
        ResponseProvider.getFailedResponse({
          message: 'Root admin has already been created',
        }),
      );
    }

    const user = await this.dataSource.transaction(async (manager) => {
      const userRepo = manager.getRepository(UserEntity);
      const adminRepo = manager.getRepository(AdminProfileEntity);
      const permissionRepo = manager.getRepository(AdminPermissionEntity);

      // Create user
      const user = userRepo.create({
        email: 'nectereadmin@mailsac.com',
        email_verified: true,
        user_type: UserType.ADMIN,
        status: UserStatus.ACTIVE,
        firstname: 'Root',
        lastname: 'Admin',
        password: ENVIRONMENT.ADMIN.ROOT_ADMIN_PASSWORD,
      });

      const savedUser = await userRepo.save(user);

      // Create admin profile
      const adminProfile = adminRepo.create({
        user: savedUser,
        role: AdminRole.ROOT_ADMIN,
      });

      const savedAdminProfile = await adminRepo.save(adminProfile);

      // Create permissions
      const permissions = permissionRepo.create(
        ADMIN_PERMISSION_PRESETS.ROOT_ADMIN.base.map((item) => ({
          module: item.module,
          actions: item.actions,
          admin: adminProfile,
        })),
      );

      await permissionRepo.save(permissions);

      // Attach relations (no extra saves needed)
      savedUser.admin_profile = savedAdminProfile;

      return savedUser;
    });

    return ResponseProvider.getSuccessResponse({
      message: 'Root admin seeded successfully',
      data: {
        root_admin: {
          id: user.id,
          email: user.email,
          role: AdminRole.ROOT_ADMIN,
          permissions: user.admin_profile.permissions,
        },
      },
    });
  }
}
