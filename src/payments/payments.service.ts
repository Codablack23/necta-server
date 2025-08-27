/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PaymentEntity } from 'src/entities/payment.entity';
import { AuthUser } from 'src/types';
import { Repository } from 'typeorm';
import Paystack from '@paystack/paystack-sdk';
import { ENVIRONMENT } from 'src/config/env.config';
import { ResponseProvider } from 'src/providers/response.provider';
import { WalletService } from 'src/wallet/wallet.service';

@Injectable()
export class PaymentsService {

    private paystackInstance = new Paystack(ENVIRONMENT.PAYSTACK.PAYSTACK_SECRET);


    constructor(
        @InjectRepository(PaymentEntity)
        private paymentRepo: Repository<PaymentEntity>,
        private walletService: WalletService

    ) { }

    async initializePayment(user: AuthUser, amount: number, baseUrl: string) {
        const newPayment = this.paymentRepo.create({
            user,
            amount,
        })

        const payment = await this.paymentRepo.save(newPayment)

        return ResponseProvider.getSuccessResponse({
            data: {
                checkout_url: `${baseUrl}/payments/checkout/${payment.id}`
            },
            message: "Payment checkout initialized successfully"
        })
    }
    async generateCheckout(paymentId: string,baseUrl:string) {
        try {
            const payment = await this.paymentRepo.findOne({
            where: { id: paymentId },
            relations: {
                user: true
            }
        })

        if (!payment) throw new Error("This payment is no longer valid")


        const res = await this.paystackInstance.transaction.initialize({
            email: payment.user.email,
            callback_url:`${baseUrl}/payments/verify`,
            amount: payment.amount * 100
        })

        payment.reference = res.data?.reference

        await this.paymentRepo.save(payment)

        return { authorization_url: res.data?.authorization_url,status:"success" }

        } catch (err) {
            const errorMessage = (err as Error).message
            return {
                status:"failed" ,
                message:errorMessage ?? "could not verify checkout transaction"
            };
        }
    }
    async verifyTransaction(reference: string) {
        try {
            const res = await this.paystackInstance.transaction.verify({ reference });

            if (res.data?.status !== 'success') {
                throw new Error("transaction was not successfull");
            }

            const payment = await this.paymentRepo.findOne({
                where: { reference },
                relations: { user:true }
            });

            if (!payment) {
                throw new Error("This payment is no longer valid");
            }


            await this.walletService.fundWallet(payment.user.id, {
                amount: payment.amount,
                txn_id: reference,
            });

            return { status:"success" };

        } catch (err) {
            const errorMessage = (err as Error).message
            return {
                status:"failed" ,
                message:errorMessage ?? "could not verify checkout transaction"
            };
        }
    }

}
