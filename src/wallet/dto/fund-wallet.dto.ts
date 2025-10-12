/* eslint-disable prettier/prettier */
import { IsNotEmpty, IsNumber, Length, } from "class-validator";

export class FundWalletDto{
    @IsNotEmpty()
    @IsNumber()
    amount:number

    @IsNotEmpty()
    txn_id:string
}
export class WithdrawFundDto{
    @IsNotEmpty()
    @IsNumber()
    amount:number

    @IsNotEmpty()
    @IsNumber()
    @Length(10)
    account_number:string
    
    @IsNotEmpty()
    @IsNumber()
    account_name:string
    
    @IsNotEmpty()
    @IsNumber()
    bank_code:string
}