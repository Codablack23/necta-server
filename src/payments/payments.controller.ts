/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Render,
  Request,
  Res,
  UseGuards,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { AuthRequest } from 'src/types';
import { PaymentDto } from './dto/payment.dto';
import { Request as ExpressRequest, Response } from 'express';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('checkout')
  @UseGuards(JwtAuthGuard)
  async initializePayment(
    @Request() req: AuthRequest,
    @Body() paymentDto: PaymentDto,
  ) {
    const baseUrl = `${req.protocol}://${req.get('host')}/api/v1`;
    return this.paymentsService.initializePayment(
      req.user,
      paymentDto.amount,
      baseUrl,
    );
  }

  @Get('checkout/success/:reference')
  @Render('payments/checkout-success')
  renderCheckoutSuccessPage(@Param('reference') reference: string) {
    return { reference };
  }

  @Get('checkout/failed')
  @Render('payments/checkout-failed')
  renderCheckoutFailedPage(@Query('message') message: string, @Query("payment_id") paymentId:string) {
    return { message,paymentId };
  }

  @Get('verify')
  async verifyTransaction(
    @Query('reference') reference: string,
    @Res() res: Response,
  ) {
    const verificationRes = await this.paymentsService.verifyTransaction(reference);
    if (verificationRes.status === 'success') {
      return res.redirect(`/api/v1/payments/checkout/success/${reference}`);
    }
    return res.redirect(
      `/api/v1/payments/checkout/failed?message=${verificationRes.message}&payment_id=""`,
    );
  }

  @Get('checkout/:id')
  @Render('payments/checkout')
  async renderCheckoutPage(
    @Param('id') checkoutId: string,
    @Res() res: Response,
    @Request() req:ExpressRequest
  ) {
    const baseUrl = `${req.protocol}://${req.get('host')}/api/v1`;
    const checkoutResponse =
      await this.paymentsService.generateCheckout(checkoutId,baseUrl);
    if (checkoutResponse.status !== 'success') {
      return res.redirect(
        `/api/v1/payments/checkout/failed?message=${checkoutResponse.message}payment_id=${checkoutId}`,
      );
    }
    return checkoutResponse;
  }
}
