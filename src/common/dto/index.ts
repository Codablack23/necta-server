import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, Length, Matches } from 'class-validator';
import { Transform } from 'class-transformer';

export class VerifyAccountDto {
  @ApiProperty({
    name: 'account_number',
    required: true,
    example: '2323456788',
    description: 'The customer’s bank account number (10–16 digits)',
  })
  @IsNotEmpty({ message: 'Please provide a valid account number' })
  @Length(10, 16, {
    message: 'Please provide an account number between 10 and 16 digits',
  })
  @Matches(/^\d+$/, { message: 'Account number must contain only digits' })
  @Transform(({ value }) => String(value))
  account_number: string;

  @ApiProperty({
    name: 'bank_code',
    required: true,
    example: '058',
    description: 'The code of the bank (usually 3 digits for Nigerian banks)',
  })
  @IsNotEmpty({ message: 'Please provide a valid bank code' })
  @Length(3, 10, {
    message: 'Please provide a bank code between 3 and 10 digits',
  })
  @Matches(/^\d+$/, { message: 'Bank code must contain only digits' })
  @Transform(({ value }) => String(value))
  bank_code: string;
}
