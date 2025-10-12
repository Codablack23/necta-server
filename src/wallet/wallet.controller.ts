/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, Param, Request, UseGuards } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { FundWalletDto, WithdrawFundDto } from './dto/fund-wallet.dto';
import { AuthRequest } from 'src/types';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { OnboardingInCompleteGuard } from 'src/guards/onboarding/completed.guard';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { SensitiveActionGuard } from 'src/guards/sensitive-actions';


@ApiTags('Wallet')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, OnboardingInCompleteGuard)
@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Post('create-wallet')
  @ApiOperation({ summary: 'Create a new wallet for the authenticated user' })
  @ApiResponse({ status: 201, description: 'Wallet created successfully' })
  createWallet(@Request() req: AuthRequest) {
    return this.walletService.createWallet(req.user.id);
  }

  @Post('fund')
  @ApiOperation({ summary: 'Fund user wallet' })
  @ApiResponse({ status: 200, description: 'Wallet funded successfully' })
  @ApiBody({ type: FundWalletDto })
  fundWallet(@Body() fundWalletDto: FundWalletDto, @Request() req: AuthRequest) {
    return this.walletService.fundWallet(req.user.id, fundWalletDto);
  }

  @Get('balance')
  @ApiOperation({ summary: 'Get current wallet balance' })
  @ApiResponse({ status: 200, description: 'Current balance returned successfully' })
  getBalance(@Request() req: AuthRequest) {
    return this.walletService.getBalance(req.user.id);
  }

  @UseGuards(SensitiveActionGuard)
  @Post('withdraw')
  @ApiOperation({ summary: 'Withdraw funds from wallet' })
  @ApiResponse({ status: 200, description: 'Withdrawal request processed' })
  @ApiBody({ type: WithdrawFundDto })
  
  withdrawFunds(@Body() withdrawFundDto: WithdrawFundDto, @Request() req: AuthRequest) {
    return this.walletService.withdrawFunds(req.user.id, withdrawFundDto);
  }

  @Get('transactions')
  @ApiOperation({ summary: 'Get list of wallet transactions' })
  @ApiResponse({ status: 200, description: 'Transactions retrieved successfully' })
  getWalletTransactions(@Request() req: AuthRequest) {
    return this.walletService.getWalletTransactions(req.user.id);
  }


  @Get('transactions/:id')
  @ApiOperation({ summary: 'Get details of a specific transaction' })
  @ApiResponse({ status: 200, description: 'Transaction detail retrieved successfully' })
  @ApiParam({ name: 'id', description: 'Transaction ID' })
  getTransactionDetails(@Param('id') id: string) {
    return this.walletService.getWalletTransaction(id);
  }
}
