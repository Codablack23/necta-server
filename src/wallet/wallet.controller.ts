/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, Param, Request, UseGuards } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { FundWalletDto, WithdrawFundDto } from './dto/fund-wallet.dto';
import { AuthRequest } from 'src/types';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { OnboardingInCompleteGuard } from 'src/guards/onboarding/completed.guard';

@Controller('wallet')
@UseGuards(JwtAuthGuard,OnboardingInCompleteGuard)
export class WalletController {
  constructor(private readonly walletService: WalletService) { }

  @Post("create-wallet")
  createWallet(@Request() req: AuthRequest) {
    return this.walletService.createWallet(req.user);
  }
  @Post("fund")
  fundWallet(@Body() fundWalletDto: FundWalletDto, @Request() req: AuthRequest) {
    return this.walletService.fundWallet(req.user.wallet.id, fundWalletDto);
  }

  @Get("balance")
  getBalance( @Request() req: AuthRequest) {
    return this.walletService.getBalance(req.user.wallet.id)
  }

  @Post("withdraw")
  withdrawFunds(@Body() withdrawFundDto: WithdrawFundDto, @Request() req: AuthRequest) {
    return this.walletService.withdrawFunds(req.user.wallet.id, withdrawFundDto);
  }

  @Get("transactions")
  getWalletTransactions(@Request() req: AuthRequest) {
    return this.walletService.getWalletTransactions(req.user.wallet.id);
  }

  @Get('transactions/:id')
  getTransactionDetails(@Param('id') id: string) {
    return this.walletService.getWalletTransaction(id);
  }

}
