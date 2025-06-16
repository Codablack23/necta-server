/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { FundWalletDto, WithdrawFundDto } from './dto/fund-wallet.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TransactionEntity, TransactionPurpose, TransactionType, UserType } from 'src/entities/transactions.entity';
import { WalletEntity } from 'src/entities/wallet.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import { AuthUser } from 'src/types';

@Injectable()
export class WalletService {

  constructor(
    @InjectRepository(TransactionEntity)
    private transactionRepository: Repository<TransactionEntity>,

    @InjectRepository(WalletEntity)
    private walletRepository: Repository<WalletEntity>,
  ) { }

  async createWallet(user:AuthUser) {
    const userWallet = this.walletRepository.findOne({
      where:{
        user:{
          id:user.id
        }
      },
      relations:{user:true}
    })

    if(userWallet) throw new BadRequestException("Wallet has been created already");
    const wallet = this.walletRepository.create({user:user})
    await this.walletRepository.save(wallet)

    return ResponseProvider.getSuccessResponse({
      data:{
        wallet,
      },
      message:"wallet created successfully"
    })
  }

  async fundWallet(walletId:string, fundWalletDto: FundWalletDto) {
  const wallet = await this.walletRepository.findOne({
      where: { id: walletId},
      relations: {
        transactions:true,
        user:true
      },
    });

    if (!wallet) throw new NotFoundException("Wallet not found");

    const systemChargeAmount = fundWalletDto.amount * 0.05;

    const fundTransaction = this.transactionRepository.create({
      amount: fundWalletDto.amount,
      wallet,
      purpose: TransactionPurpose.FUNDING,
      userType: (wallet.user.account_type as unknown) as UserType,
      type: TransactionType.CREDIT,
      currency: "NGN"
    });

    const chargeTransaction = this.transactionRepository.create({
      amount: systemChargeAmount,
      wallet,
      purpose: TransactionPurpose.FUNDING,
      userType: (wallet.user.account_type as unknown) as UserType,
      type: TransactionType.DEBIT,
      currency: "NGN"
    });

    const systemChargeTransaction = this.transactionRepository.create({
      amount: systemChargeAmount,
      purpose: TransactionPurpose.FUNDING,
      userType: UserType.SYSTEM,
      type: TransactionType.CREDIT,
      currency: "NGN"
    });

    await this.transactionRepository.save([
      fundTransaction,
      chargeTransaction,
      systemChargeTransaction
    ]);

    return ResponseProvider.getSuccessResponse({
      data: { transaction: fundTransaction },
      message: "Wallet funded successfully"
    });
  }

  async withdrawFunds(walletId:string, withdrawDto: WithdrawFundDto) {
    const wallet = await this.walletRepository.findOne({
      where: { id: walletId},
      relations: {
        transactions:true,
        user:true
      },
    });

    if (!wallet) throw new NotFoundException("Wallet not found");

    if (!wallet.canWithdraw(withdrawDto.amount)) {
      throw new BadRequestException("Insufficient available balance for withdrawal");
    }

    const withdrawalTransaction = this.transactionRepository.create({
      amount: withdrawDto.amount,
      wallet,
      purpose: TransactionPurpose.WITHDRAWAL,
      userType: (wallet.user.account_type as unknown) as UserType,
      type: TransactionType.DEBIT,
      currency: "NGN"
    });

    await this.transactionRepository.save(withdrawalTransaction);

    return ResponseProvider.getSuccessResponse({
      data: { transaction: withdrawalTransaction },
      message: "Withdrawal successful"
    });
  }

  async getBalance(walletId: string) {
    const wallet = await this.walletRepository.findOne({
      where: { id: walletId },
      relations: ['transactions'],
    });

    if (!wallet) throw new NotFoundException("Wallet not found");

    const [totalBalance, availableBalance, heldFunds] = await Promise.all([
      wallet.getBalance(),
      wallet.getAvailableBalance(),
      wallet.getHeldFunds()
    ])


    return ResponseProvider.getSuccessResponse({
      data: {
        totalBalance,
        availableBalance,
        heldFunds,
      },
      message: "Balance retrieved successfully"
    })
  }
  async getWalletTransactions(walletId: string) {
    const wallet = await this.walletRepository.findOne({
      where: { id: walletId },
      relations: ['transactions'],
    });

    if (!wallet) throw new NotFoundException("Wallet not found");

    const transactions = wallet.transactions


    return ResponseProvider.getSuccessResponse({
      data: {
       transactions
      },
      message: "transactions retrieved successfully"
    })
  }
  async getWalletTransaction(transactionId: string) {
    const transaction = await this.transactionRepository.findOne({
      where: { id: transactionId },
    });

    if (!transaction) throw new NotFoundException("Transaction not found");


    return ResponseProvider.getSuccessResponse({
      data: {
       transaction
      },
      message: "transaction retrieved successfully"
    })
  }
}
