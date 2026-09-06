/* eslint-disable prettier/prettier */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsPhoneNumber, Length, IsStrongPassword, Matches, IsEnum, IsNumber, IsUrl, IsNotEmpty } from 'class-validator';
import { sensitiveActions, SensitiveActionType } from 'src/entities/sensitive_token.entity';

export class UpdateUserDto {
    @IsOptional()
    @IsString()
     @ApiProperty({
        example: "Jane",
        name: "firstname",
        type: "string"
    })
    firstname?: string;

    @IsOptional()
    @IsString()
     @ApiProperty({
        example: "Doe",
        name: "lastname",
        type: "string"
    })
    lastname?: string;

    @IsOptional()
    @IsString()
     @ApiProperty({
        example: "China",
        name: "country",
        type: "string"
    })
    country?: string;

    @IsOptional()
    @IsPhoneNumber(null, { message: 'Invalid phone number' })
     @ApiProperty({
        example: "+2349072563379",
        name: "phone_number",
        type: "string"
    })
    phone_number?: string;
}

export class UpdateProfilePictureDto {
    @IsNotEmpty({message:"Please provide your image url"})
     @IsUrl()
     @ApiProperty({
        example: "https://avatar.com",
        name: "profile_picture",
        type: "string"
    })
    profile_picture: string;
}


export class UpdatePasswordDto {
    @IsString()
    @Length(8)
    @IsStrongPassword()
    @ApiProperty({
        example: "@StrongPassword23",
        name: "password",
        type: "string"
    })
    password: string;
}
export class ChangePasswordDto {
    @IsString()
    @Length(8)
    @IsStrongPassword()
    @ApiProperty({
        example: "@StrongPassword23",
        name: "password",
        type: "string"
    })
    password: string;
}


export class UpdatePinDto {
  @IsString()
  @Length(4, 4)
  @Matches(/^\d{4}$/, { message: 'PIN must be 4 digits' })
  @ApiProperty({
    example: "1234",
    name: "pin",
    type: "string"
  })
  pin: string;
}

export class VerifyPinDto {
  @ApiProperty({
    example: "1234",
    name: "pin",
    type: "string"
  })
  @IsString()
  @Length(4, 4)
  @Matches(/^\d{4}$/, { message: 'PIN must be 4 digits' })
  pin: string;
  
  @ApiPropertyOptional({
    example: SensitiveActionType.CHANGE_PIN,
    name: 'action',
    enum: SensitiveActionType,
  })
  @IsOptional()
  @IsEnum(SensitiveActionType, {
    message: `Action can only be ${sensitiveActions.join(', ')}`,
  })
  action?: SensitiveActionType;
}

export class UpdateUserLocationDto {
  @ApiProperty({
    description: 'Latitude coordinate of the user location',
    example: 6.5244,
  })
  @IsNumber()
  latitude: number;

  @ApiProperty({
    description: 'Longitude coordinate of the user location',
    example: 3.3792,
  })
  @IsNumber()
  longitude: number;

  @ApiPropertyOptional({
    description: 'Accuracy of the location in meters',
    example: 15.5,
  })
  @IsOptional()
  @IsNumber()
  accuracy?: number;

  @ApiPropertyOptional({
    description: 'Place ID from provider (Google Maps, etc.)',
    example: 'ChIJkbeSa_BfYzARphNChaFPjNc',
  })
  @IsOptional()
  @IsString()
  place_id?: string;

  @ApiPropertyOptional({
    description: 'Full formatted address',
    example: 'Lagos Island, Lagos, Nigeria',
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({
    description: 'City name',
    example: 'Lagos',
  })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({
    description: 'Country name',
    example: 'Nigeria',
  })
  @IsOptional()
  @IsString()
  country?: string;
}

