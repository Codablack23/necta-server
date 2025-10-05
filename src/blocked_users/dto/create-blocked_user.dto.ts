import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class CreateBlockedUserDto {
  @ApiProperty({
    description: 'User ID to add as favourite',
    example: 'uuid-here',
  })
  @IsUUID()
  user_id: string;
}
