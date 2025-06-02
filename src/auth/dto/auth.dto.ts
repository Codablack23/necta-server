/* eslint-disable prettier/prettier */
import { ApiProperty } from "@nestjs/swagger";
import {IsEmail, IsStrongPassword, Length} from "class-validator";

export class CreateUserDto {
   @IsEmail()
   @ApiProperty({
      example:"goodluckedih@gmail.com",
      name: "email",
      type:"string"
   })
   email: string;

   @Length(8)
   @IsStrongPassword()
   @ApiProperty({
      example:"@StrongPassword23",
      name: "password",
      type:"string"
   })
   password:string
}

export class VerifyOtpDto {
   @Length(6)
   @ApiProperty({
      example:"123456",
      name: "password",
      type:"string"
   })
   otp:string
}
