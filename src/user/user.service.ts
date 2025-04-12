/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { Repository } from 'typeorm';
import { AuthUser } from 'src/types';
import { ResponseProvider } from 'src/providers/response.provider';

@Injectable()
export class UserService {

  constructor(
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
  ){}

  async getProfile(user:AuthUser) {
    const userProfile =  await this.userRepository.findOne({
      where: {
        id:user.id,
      },
      relations: ["client_profile", "worker_profile","contractor_profile"],
    })

    return ResponseProvider.getSuccessResponse({
      data:{profile:userProfile},
      message:"Profile Retrieved successfully"
    })
  }

  update(userId: string, updateUserDto: UpdateUserDto) {
    return {userId, updateUserDto}
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
