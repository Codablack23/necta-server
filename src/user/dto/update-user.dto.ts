/* eslint-disable prettier/prettier */
import { IsOptional, IsString, IsPhoneNumber, Length, IsStrongPassword, IsNumber } from 'class-validator';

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
    @IsOptional()
    @IsString()
    @Length(8)
    @IsStrongPassword()
    password?: string;
}
export class UpdatePinDto {
    @IsOptional()
    @IsString()
    @Length(4,4)
    @IsNumber()
    pin?: string;
}
