/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsPhoneNumber, Length, IsStrongPassword, Matches } from 'class-validator';

export class UpdateUserDto {
    @IsOptional()
    @IsString()
    firstname?: string;

    @IsOptional()
    @IsString()
    lastname?: string;

    @IsOptional()
    @IsString()
    country?: string;

    @IsOptional()
    @IsPhoneNumber(null, { message: 'Invalid phone number' })
    phone_number?: string;
}
export class UpdatePasswordDto {
    @IsString()
    @Length(8)
    @IsStrongPassword()
    @ApiProperty({
        example: "@StrongPassword23",
        name: "current_password",
        type: "string"
    })
    current_password: string;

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
    name: "current_pin",
    type: "string"
  })
  current_pin: string;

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
