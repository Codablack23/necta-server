/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  PaymentCategory,
  PaymentEntity,
  PaymentStatus,
} from 'src/entities/payment.entity';
import { AuthUser } from 'src/types';
import { Repository } from 'typeorm';
import Paystack from '@paystack/paystack-sdk';
import { ENVIRONMENT } from 'src/config/env.config';
import { ResponseProvider } from 'src/providers/response.provider';
import { WalletService } from 'src/wallet/wallet.service';
import { TransactionType } from 'src/entities/transactions.entity';
import { JobOffersService } from 'src/job-offers/job-offers.service';
import { JobOffersEntity } from 'src/entities/offers.entity';
import { PaymentDto } from './dto/payment.dto';

@Injectable()
export class PaymentsService {
  private paystackInstance = new Paystack(ENVIRONMENT.PAYSTACK.PAYSTACK_SECRET);

  constructor(
    @InjectRepository(PaymentEntity)
    private paymentRepo: Repository<PaymentEntity>,
    private walletService: WalletService,
    private jobOfferService: JobOffersService,
  ) {}

  private COMMISSION_RATE = 0.07;

  async initializePayment(
  user: AuthUser,
  dto: PaymentDto,
  baseUrl: string,
) {
  let category = PaymentCategory.WALLET;
  let jobOffer: JobOffersEntity | undefined;

  if (dto.job_offer_id) {
    jobOffer = await this.jobOfferService.getJobOffer(user.id,dto.job_offer_id)

    category = PaymentCategory.JOB_OFFER;

    const jobAmount = Number(jobOffer.project_budget);
    const commission = Math.round((jobAmount * 7) / 100);
    const expectedAmount = jobAmount + commission;

    if (dto.amount !== expectedAmount) {
      throw new BadRequestException(
        `Payment amount must be ${expectedAmount}`,
      );
    }
  }

  const payment = await this.paymentRepo.save(
    this.paymentRepo.create({
      user,
      amount: dto.amount,
      category,
      job_offer: jobOffer,
    }),
  );

  return ResponseProvider.getSuccessResponse({
    data: {
      checkout_url: `${baseUrl}/payments/checkout/${payment.id}`,
    },
    message: 'Payment checkout initialized successfully',
  });
}
  async generateCheckout(paymentId: string, baseUrl: string) {
    try {
      const payment = await this.paymentRepo.findOne({
        where: { id: paymentId },
        relations: {
          user: true,
        },
      });

      if (!payment) throw new Error('This payment is no longer valid');

      const res = await this.paystackInstance.transaction.initialize({
        email: payment.user.email,
        callback_url: `${baseUrl}/payments/verify`,
        amount: payment.amount * 100,
      });
        
        if (!res.data.reference) {
            throw new Error("Error occured could not generate paystack checkout")  
        }

      payment.reference = res.data?.reference;

      await this.paymentRepo.save(payment);

      return {
        authorization_url: res.data?.authorization_url,
        status: 'success',
      };
    } catch (err) {
      const errorMessage = (err as Error).message;
      return {
        status: 'failed',
        message: errorMessage ?? 'could not verify checkout transaction',
      };
    }
  }
  async verifyTransaction(reference: string) {
    try {
      const res = await this.paystackInstance.transaction.verify({ reference });

      if (res.data?.status !== 'success') {
        throw new Error('transaction was not successfull');
      }

      const payment = await this.paymentRepo.findOne({
        where: { reference },
        relations: {
          user: true,
          job_offer: {
            sender: true,
            service_provider: {
              user:true
            }
          },
        },
      });

      if (!payment) {
        throw new Error('This payment is no longer valid');
      }

      if (payment.category == PaymentCategory.JOB_OFFER && payment.job_offer) {
        await this.jobOfferService.commenceJob(
          payment.job_offer.id,
          payment.job_offer.sender.id,
        );
      } else {
        await this.walletService.fundWallet(payment.user.id, {
          amount: payment.amount,
          txn_id: reference,
        });
      }

      return { status: 'success' };
    } catch (err) {
      const errorMessage = (err as Error).message;
      return {
        status: 'failed',
        message: errorMessage ?? 'could not verify checkout transaction',
      };
    }
  }

  async completeTransfer(reference: string) {
    try {
      const payment = await this.paymentRepo.findOne({
        where: { reference, type: TransactionType.DEBIT },
      });

      if (!payment) return;

      if (payment.status !== PaymentStatus.SUCCESS) {
        payment.status = PaymentStatus.SUCCESS;
        payment.paid_at = new Date();
        await this.paymentRepo.save(payment);
      }
    } catch (error) {
      console.log(`Transfer Webhook Failed: ${error}`);
    }
  }

  async reverseTransfer(reference: string) {
    try {
      const payment = await this.paymentRepo.findOne({
        where: { reference, type: TransactionType.DEBIT },
        relations: { user: true },
      });

      if (!payment || payment.status === PaymentStatus.FAILED) return;

      await this.walletService.reverseTransaction(payment.user.id, {
        amount: payment.amount,
        txn_id: reference,
      });

      payment.status = PaymentStatus.FAILED;
      await this.paymentRepo.save(payment);
    } catch (error) {
      console.log(`Transfer reversal failed: ${error}`);
    }
  }
}
