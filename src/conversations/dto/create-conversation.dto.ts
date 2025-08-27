/* eslint-disable prettier/prettier */

import { IsString } from "class-validator";
import { SendMessageDto } from "./send-message.dto";


export class CreateConversationDto {
    @IsString()
    receiver_id:string
}
export class CreateConversationWithMessageDto extends SendMessageDto {
    @IsString()
    receiver_id:string

}



