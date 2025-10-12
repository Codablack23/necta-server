/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, Length, Matches } from 'class-validator';

export class FundWalletDto {
  @ApiProperty({
    example: 5000,
    description: 'Amount to fund the wallet with (in Naira)',
    type: Number,
  })
  @IsNotEmpty({ message: 'Please provide an amount' })
  @IsNumber({}, { message: 'Amount must be a valid number' })
  amount: number;

  @ApiProperty({
    example: 'TXN123456789',
    description: 'Unique transaction reference or ID from the payment provider',
    type: String,
  })
  @IsNotEmpty({ message: 'Please provide a transaction ID' })
  @IsString({ message: 'Transaction ID must be a string' })
  txn_id: string;
}

export class WithdrawFundDto {
  @ApiProperty({
    example: 2500,
    description: 'Amount to withdraw from the user’s wallet (in Naira)',
    type: Number,
  })
  @IsNotEmpty({ message: 'Please provide an amount' })
  @IsNumber({}, { message: 'Amount must be a valid number' })
  amount: number;

  @ApiProperty({
    example: '2323456788',
    description: 'The customer’s bank account number (10–16 digits)',
    type: String,
  })
  @IsNotEmpty({ message: 'Please provide an account number' })
  @IsString({ message: 'Account number must be a string' })
  @Length(10, 16, { message: 'Account number must be between 10 and 16 digits' })
  @Matches(/^\d+$/, { message: 'Account number must contain only digits' })
  account_number: string;

  @ApiProperty({
    example: 'John Doe',
    description: 'The name on the bank account',
    type: String,
  })
  @IsNotEmpty({ message: 'Please provide an account name' })
  @IsString({ message: 'Account name must be a string' })
  account_name: string;

  @ApiProperty({
    example: '058',
    description: 'The code of the recipient’s bank (3–10 digits)',
    type: String,
  })
  @IsNotEmpty({ message: 'Please provide a bank code' })
  @IsString({ message: 'Bank code must be a string' })
  @Length(3, 10, { message: 'Bank code must be between 3 and 10 digits' })
  @Matches(/^\d+$/, { message: 'Bank code must contain only digits' })
  bank_code: string;
}
