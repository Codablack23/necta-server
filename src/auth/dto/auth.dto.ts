/* eslint-disable prettier/prettier */
import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsStrongPassword, Length } from "class-validator";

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
