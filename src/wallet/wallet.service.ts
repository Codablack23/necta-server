/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { FundWalletDto, WithdrawFundDto } from './dto/fund-wallet.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TransactionEntity, TransactionPurpose, TransactionType, UserType } from 'src/entities/transactions.entity';
import { WalletEntity } from 'src/entities/wallet.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import { UserEntity } from 'src/entities/user.entity';
import { PaymentEntity } from 'src/entities/payment.entity';
import { PaystackProvider } from 'src/providers/paystack.provider';
import { v4 } from 'uuid';


@Injectable()
export class WalletService {

  constructor(
    @InjectRepository(TransactionEntity)
    private transactionRepository: Repository<TransactionEntity>,

    @InjectRepository(WalletEntity)
    private walletRepository: Repository<WalletEntity>,

    @InjectRepository(PaymentEntity)
    private paymentRepo: Repository<PaymentEntity>,

    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
  ) { }

  async createWallet(userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } })
    const userWallet = await this.walletRepository.findOne({
      where: {
        user: {
          id: userId
        }
      },
      relations: { user: true }
    })

    if (userWallet && user.wallet) throw new BadRequestException("Wallet has been created already");

    const wallet = this.walletRepository.create({})
    const newWallet = await this.walletRepository.save(wallet)

    user.wallet = newWallet
    await this.userRepository.save(user)

    const balance = await wallet.getAvailableBalance();

    return ResponseProvider.getSuccessResponse({
      data: {
        wallet: {
          ...wallet,
          balance,
        },
      },
      message: "wallet created successfully"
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

  async reverseTransaction(userId: string, fundWalletDto: FundWalletDto) {
  const wallet = await this.walletRepository.findOne({
    where: { user: { id: userId } },
    relations: { transactions: true, user: true },
  });

  if (!wallet) {
    throw new NotFoundException('Wallet not found');
  }

  const systemChargeAmount = fundWalletDto.amount * 0.03;

  // 🧠 Step 1: Check if this reversal already exists
  const existingRefund = await this.transactionRepository.findOne({
    where: { reference: fundWalletDto.txn_id, purpose: TransactionPurpose.REFUND },
  });

  if (existingRefund) {
    // Webhook already processed — skip to prevent double-credit
    return;
  }

  // 🧾 Step 2: Create reversal entries
  const refundTransaction = this.transactionRepository.create({
    amount: fundWalletDto.amount,
    wallet,
    purpose: TransactionPurpose.REFUND,
    userType: wallet.user.account_type as unknown as UserType,
    type: TransactionType.CREDIT,
    reference:fundWalletDto.txn_id,
    currency: 'NGN',
  });

  const userChargeRefundTransaction = this.transactionRepository.create({
    amount: systemChargeAmount,
    wallet,
    purpose: TransactionPurpose.REFUND,
    userType: wallet.user.account_type as unknown as UserType,
    type: TransactionType.CREDIT,
    reference:fundWalletDto.txn_id,
    currency: 'NGN',
  });

  const systemChargeRefundTransaction = this.transactionRepository.create({
    amount: systemChargeAmount,
    purpose: TransactionPurpose.REFUND,
    userType: UserType.SYSTEM,
    type: TransactionType.DEBIT,
    reference:fundWalletDto.txn_id,
    currency: 'NGN',
  });

  await this.transactionRepository.save([
    refundTransaction,
    systemChargeRefundTransaction,
    userChargeRefundTransaction,
  ]);
}



  async withdrawFunds(userId: string, withdrawDto: WithdrawFundDto) {
    const wallet = await this.walletRepository.findOne({
      where: { user: { id: userId } },
      relations: {
        transactions: true,
        user: true
      },
    });

    if (!wallet) throw new NotFoundException("Wallet not found");

    if (!wallet.canWithdraw(withdrawDto.amount)) {
      throw new BadRequestException("Insufficient available balance for withdrawal");
    }
    await PaystackProvider.verifyAccount(withdrawDto.account_number, withdrawDto.bank_code)
    const { recipient_code: recipient } = await PaystackProvider.createTransferRecipient({
      accountName: withdrawDto.account_name,
      accountNumber: withdrawDto.account_number,
      bankCode: withdrawDto.bank_code
    })

    const reference = v4();

    await PaystackProvider.initiateTransfer({
      reference,
      recipient,
      amount: withdrawDto.amount,
    })

    const newPayment = this.paymentRepo.create({
      user: wallet.user,
      reference,
      type: TransactionType.DEBIT,
      amount: withdrawDto.amount,
    })

    await this.paymentRepo.save(newPayment)

    const charges = withdrawDto.amount * 0.03;

    const withdrawalTransaction = this.transactionRepository.create({
      amount: withdrawDto.amount,
      wallet,
      purpose: TransactionPurpose.WITHDRAWAL,
      userType: (wallet.user.account_type as unknown) as UserType,
      type: TransactionType.DEBIT,
      currency: "NGN"
    });
    const systemChargeTransaction = this.transactionRepository.create({
      amount: charges,
      wallet,
      purpose: TransactionPurpose.CHARGE,
      userType: UserType.SYSTEM,
      type: TransactionType.DEBIT,
      currency: "NGN"
    });

    await this.transactionRepository.save([withdrawalTransaction,systemChargeTransaction]);

    return ResponseProvider.getSuccessResponse({
      data: { transaction: withdrawalTransaction },
      message: "Withdrawal successful"
    });
  }

  async getBalance(userId: string) {
    const wallet = await this.walletRepository.findOne({
      where: { user: { id: userId } },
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
      where: { user: { id: userId } },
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
