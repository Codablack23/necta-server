/* eslint-disable prettier/prettier */
import {
  IsNumber,
  IsOptional,
  IsUUID,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PaymentDto {
  @ApiProperty({
    example: 1070,
    description:
      'Payment amount in NGN. For job offer payments, this must equal the job offer amount plus the 7% non-refundable commission fee.',
  })
  @IsNumber()
  @Min(1)
  amount: number;

  @ApiPropertyOptional({
    example: '8c1ab83e-46b2-489f-bf28-7a45244fc1a1',
    description:
      'Job offer ID. When provided, the payment is automatically treated as a job offer payment and the amount is validated against the job offer amount plus the 7% commission.',
  })
  @IsOptional()
  @IsUUID()
  job_offer_id?: string;
}