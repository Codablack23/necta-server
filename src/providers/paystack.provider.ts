import axios, { AxiosError } from 'axios';
import { ENVIRONMENT } from 'src/config/env.config';
import { ResponseProvider } from './response.provider';
import { BadGatewayException, BadRequestException } from '@nestjs/common';

interface CreateTransferRecipientDto {
  accountNumber: string;
  accountName: string;
  bankCode: string;
}
interface InitiateTransferDto {
  recipient: string;
  reference: string;
  amount: number;
}

export class PaystackProvider {
  private static baseURL = 'https://api.paystack.co';
  static async getBanks() {
    try {
      const res = await axios.get(`${this.baseURL}/bank`, {
        headers: {
          Authorization: `Bearer ${ENVIRONMENT.PAYSTACK.PAYSTACK_SECRET}`,
        },
      });
      if (res?.data?.status != true) {
        throw new Error(
          res?.data.message ?? 'An error occurred could not fetch bank',
        );
      }
      return ResponseProvider.getSuccessResponse({
        message: 'Banks retrieved successfully',
        data: {
          banks: res.data.data,
        },
      });
    } catch (err) {
      const errMessage =
        (err as Error)?.message ?? 'An error occured could not fetch bank';
      return ResponseProvider.getFailedResponse({ message: errMessage });
    }
  }
  static async verifyAccountDetails(accountNumber: string, bankCode: string) {
    try {
      const res = await axios.get(
        `${this.baseURL}/bank/resolve?account_number=${accountNumber}&bank_code=${bankCode}`,
        {
          headers: {
            Authorization: `Bearer ${ENVIRONMENT.PAYSTACK.PAYSTACK_SECRET_LIVE ?? ENVIRONMENT.PAYSTACK.PAYSTACK_SECRET} `,
          },
        },
      );
      if (res?.data?.status != true) {
        throw new Error(
          res?.data.message ?? 'An error occurred could not fetch bank',
        );
      }
      return ResponseProvider.getSuccessResponse({
        message: 'Accounts Details retrieved successfully',
        data: {
          account_details: res.data.data,
        },
      });
    } catch (err) {
      if (err instanceof AxiosError) {
        const message =
          err?.response?.data?.message ??
          'An error occured could not verify account details';
        return ResponseProvider.getFailedResponse({ message });
      }
      const errMessage =
        (err as Error)?.message ??
        'An error occured could not verify account details';
      return ResponseProvider.getFailedResponse({ message: errMessage });
    }
  }
  static async verifyAccount(accountNumber: string, bankCode: string) {
    try {
      const res = await axios.get(
        `${this.baseURL}/bank/resolve?account_number=${accountNumber}&bank_code=${bankCode}`,
        {
          headers: {
            Authorization: `Bearer ${ENVIRONMENT.PAYSTACK.PAYSTACK_SECRET_LIVE ?? ENVIRONMENT.PAYSTACK.PAYSTACK_SECRET}`,
          },
        },
      );

      if (!res?.data?.status) {
        throw new BadRequestException(
          res?.data?.message ?? 'Invalid account details',
        );
      }

      // ✅ Do nothing — it’s valid, just return silently
      return;
    } catch (error) {
      throw new BadRequestException(
        error?.response?.data?.message ?? 'Could not verify account details',
      );
    }
  }

  static async createTransferRecipient({
    accountName,
    accountNumber,
    bankCode,
  }: CreateTransferRecipientDto) {
    const res = await axios.post(
      `${this.baseURL}/transferrecipient`,
      {
        type: 'nuban',
        name: accountName,
        account_number: accountNumber,
        bank_code: bankCode,
        currency: 'NGN',
      },
      {
        headers: {
          Authorization: `Bearer ${ENVIRONMENT.PAYSTACK.PAYSTACK_SECRET}`,
        },
      },
    );
    if (res?.data?.status != true) {
      throw new BadRequestException(
        ResponseProvider.getFailedResponse({
          message:
            res?.data.message ??
            'An error occurred could not create transfer recipient',
        }),
      );
    }
    return {
      recipient_code: res.data.recipient_code,
      details: res.data,
    };
  }
  static async initiateTransfer({
    recipient,
    amount,
    reference,
  }: InitiateTransferDto) {
    const res = await axios.post(
      `${this.baseURL}/transfer`,
      {
        recipient,
        reference,
        amount: amount * 100,
        reason: 'Funds Withdrawal',
        source: 'balance',
      },
      {
        headers: {
          Authorization: `Bearer ${ENVIRONMENT.PAYSTACK.PAYSTACK_SECRET}`,
        },
      },
    );
    if (res?.data?.status != true) {
      throw new BadGatewayException(
        ResponseProvider.getFailedResponse({
          message:
            res?.data.message ??
            'An error occurred could not reach payment gateway',
        }),
      );
    }
    return {
      transfer_code: res.data.data.transfer_code,
      status: res.data.data.status,
      reference: res.data.data.reference,
      details: res.data.data,
    };
  }
}
