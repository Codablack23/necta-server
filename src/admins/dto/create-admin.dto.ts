import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsOptional,
  IsString,
  IsNumber,
  Min,
  IsPhoneNumber,
  IsEmail,
  IsEnum,
} from 'class-validator';
import { AdminRole } from 'src/types';

export class CreateAdminDto {
  @ApiProperty({
    name: 'firstname',
    example: 'Jane',
    required: false,
  })
  @IsString()
  firstname: string;

  @ApiProperty({
    name: 'lastname',
    example: 'Doe',
    required: false,
  })
  @IsString()
  lastname: string;

  @ApiProperty({
    name: 'phone_number',
    example: '+2348012345678',
    required: false,
  })
  @IsPhoneNumber(null)
  phone_number: string;

  @ApiProperty({
    name: 'email',
    example: 'jane.doe@example.com',
    required: false,
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    name: 'role',
    enum: AdminRole,
    example: AdminRole.SUPER_ADMIN,
    required: false,
  })
  @IsEnum(AdminRole)
  role: AdminRole;
}

export class AdminListQueryDto {
  @ApiProperty({ name: 'search', example: 'jane Doe', required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page: number = 1;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit: number = 10;
}
