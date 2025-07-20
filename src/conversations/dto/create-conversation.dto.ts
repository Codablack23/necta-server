/* eslint-disable prettier/prettier */

import { IsString } from "class-validator";


export class CreateConversationDto {
    @IsString()
    receiver_id:string
}
export class CreateConversationWithMessageDto {
    @IsString()
    receiver_id:string

    @IsString()
    message:string
}

