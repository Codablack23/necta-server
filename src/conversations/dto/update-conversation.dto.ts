/* eslint-disable prettier/prettier */
import { ConversationAction } from 'src/types';
import { IsEnum } from 'class-validator';

export class UpdateConversationDto{
    @IsEnum(ConversationAction)
    action:ConversationAction
}
