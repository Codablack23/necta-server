/* eslint-disable prettier/prettier */
import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsStrongPassword, Length } from "class-validator";
import { SensitiveActionType, sensitiveActions } from "src/entities/sensitive_token.entity";

export class CreateUserDto {
   @IsEmail()
   @ApiProperty({
      example: "goodluckedih@gmail.com",
      name: "email",
      type: "string"
   })
   email: string;

   @Length(8)
   @IsStrongPassword()
   @ApiProperty({
      example: "@StrongPassword23",
      name: "password",
      type: "string"
   })
   password: string
}

export class ForgotPasswordDto {
   @IsEmail()
   @ApiProperty({
      example: "goodluckedih@gmail.com",
      name: "email",
      type: "string"
   })
   email: string;
}
export class VerifyForgotPasswordDto {
   @IsEmail()
   @ApiProperty({
      example: "goodluckedih@gmail.com",
      name: "email",
      type: "string"
   })
   email: string;

   @Length(4)
   @ApiProperty({
      example: "1234",
      name: "otp",
      type: "string"
   })
   otp: string
}
export class GoogleLoginDto {
   @IsNotEmpty()
   @ApiProperty({
      example: "some_access_token_here",
      name: "access_token",
      type: "string"
   })
   access_token: string
}

export class VerifyOtpDto {
   @Length(4)
   @ApiProperty({
      example: "1234",
      name: "otp",
      type: "string"
   })
   otp: string

   @ApiProperty({
      example: SensitiveActionType.CHANGE_PASSWORD,
      name: "action",
      type: "string"
   })
   @IsOptional()
   @IsEnum(SensitiveActionType, { message: `actions can only be ${sensitiveActions.join("")}` })
   action?: SensitiveActionType;
}
export class ChangePasswordDto {
   @IsStrongPassword({
      minLowercase:1,
      minSymbols:1,
      minLength:8
   })
   @ApiProperty({
      example: "@StrongPassword23",
      name: "password",
      type: "string"
   })
   password: string
}
export class ResetPasswordDto {
   @IsEmail()
   @ApiProperty({
      example: "goodluckedih@gmail.com",
      name: "email",
      type: "string"
   })
   email: string;

   @Length(4)
   @ApiProperty({
      example: "1234",
      name: "otp",
      type: "string"
   })
   otp: string

   @Length(8)
   @IsStrongPassword()
   @ApiProperty({
      example: "@StrongPassword23",
      name: "password",
      type: "string"
   })
   password: string
}
