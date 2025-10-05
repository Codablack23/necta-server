/* eslint-disable prettier/prettier */

import { IsString } from "class-validator";
import { SendMessageDto } from "./send-message.dto";
import { ApiProperty } from "@nestjs/swagger";

export class CreateConversationDto {
  @ApiProperty({
    description: "The ID of the user who will receive the conversation",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsString()
  receiver_id: string;
}

export class CreateConversationWithMessageDto extends SendMessageDto {
  @ApiProperty({
    description: "The ID of the user who will receive the conversation along with the message",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsString()
  receiver_id: string;
}
