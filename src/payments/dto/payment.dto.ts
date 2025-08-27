/* eslint-disable prettier/prettier */

import { IsNumber, Min } from "class-validator";

export class PaymentDto {
    @IsNumber()
    @Min(1)
    amount: number; // amount in kobo (e.g., ₦1000 = 100000)
}