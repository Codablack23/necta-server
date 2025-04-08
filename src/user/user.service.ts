/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {

  getProfile() {
    return ""
  }

  update(userId: string, updateUserDto: UpdateUserDto) {
    return {userId, updateUserDto}
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
