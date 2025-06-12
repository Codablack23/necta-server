/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { UpdateWalletDto } from './dto/update-wallet.dto';

@Injectable()
export class WalletService {
  create(createWalletDto: CreateWalletDto) {
    return createWalletDto;
  }

  findAll() {
    return `This action returns all wallet`;
  }

  findOne(id: number) {
    return id
  }

  update(id: number, updateWalletDto: UpdateWalletDto) {
    return {id,updateWalletDto}
  }

  remove(id: number) {
    return `This action removes a #${id} wallet`;
  }
}
