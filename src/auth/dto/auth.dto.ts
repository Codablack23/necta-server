/* eslint-disable prettier/prettier */
import {IsEmail, IsStrongPassword, Length} from "class-validator";

export class CreateUserDto {
   @IsEmail()
   email: string;

   @Length(8)
   @IsStrongPassword()
   password:string
}
