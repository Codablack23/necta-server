/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { FundWalletDto, WithdrawFundDto } from './dto/fund-wallet.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TransactionEntity, TransactionPurpose, TransactionType, UserType } from 'src/entities/transactions.entity';
import { WalletEntity } from 'src/entities/wallet.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import { UserEntity } from 'src/entities/user.entity';


@Injectable()
export class WalletService {

  constructor(
    @InjectRepository(TransactionEntity)
    private transactionRepository: Repository<TransactionEntity>,

    @InjectRepository(WalletEntity)
    private walletRepository: Repository<WalletEntity>, 
    
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
  ) { }

  async createWallet(userId:string) {
    const user  = await this.userRepository.findOne({where:{id:userId}})
    const userWallet = await this.walletRepository.findOne({
      where:{
        user:{
          id:userId
        }
      },
      relations:{user:true}
    })

    if(userWallet && user.wallet) throw new BadRequestException("Wallet has been created already");

    const wallet = this.walletRepository.create({})
    const newWallet = await this.walletRepository.save(wallet)

    user.wallet = newWallet
    await this.userRepository.save(user)

    const balance = await wallet.getAvailableBalance();

    return ResponseProvider.getSuccessResponse({
      data:{
        wallet:{
          ...wallet,
          balance,
        },
      },
      message:"wallet created successfully"
    })
  }

 async fundWallet(userId: string, fundWalletDto: FundWalletDto) {
  let wallet = await this.walletRepository.findOne({
    where: { user: { id: userId } },
    relations: { transactions: true, user: true },
  });

  // Auto-create wallet if not found
  if (!wallet) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('User not found');

    wallet = this.walletRepository.create({
      user,
    });

    await this.walletRepository.save(wallet);
  }

  const systemChargeAmount = fundWalletDto.amount * 0.05;

  const fundTransaction = this.transactionRepository.create({
    amount: fundWalletDto.amount,
    wallet,
    purpose: TransactionPurpose.FUNDING,
    userType: wallet.user.account_type as unknown as UserType,
    type: TransactionType.CREDIT,
    currency: 'NGN',
  });

  const chargeTransaction = this.transactionRepository.create({
    amount: systemChargeAmount,
    wallet,
    purpose: TransactionPurpose.FUNDING,
    userType: wallet.user.account_type as unknown as UserType,
    type: TransactionType.DEBIT,
    currency: 'NGN',
  });

  const systemChargeTransaction = this.transactionRepository.create({
    amount: systemChargeAmount,
    purpose: TransactionPurpose.FUNDING,
    userType: UserType.SYSTEM,
    type: TransactionType.CREDIT,
    currency: 'NGN',
  });

  await this.transactionRepository.save([
    fundTransaction,
    chargeTransaction,
    systemChargeTransaction,
  ]);

  return ResponseProvider.getSuccessResponse({
    data: { transaction: fundTransaction },
    message: 'Wallet funded successfully',
  });
}


  async withdrawFunds(userId:string, withdrawDto: WithdrawFundDto) {
    const wallet = await this.walletRepository.findOne({
      where: { user: {id:userId}},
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

  async getBalance(userId: string) {
    const wallet = await this.walletRepository.findOne({
      where: { user:{id:userId} },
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
  async getWalletTransactions(userId: string) {
    const wallet = await this.walletRepository.findOne({
      where: { user:{id:userId} },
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
