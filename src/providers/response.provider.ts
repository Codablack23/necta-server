/* eslint-disable prettier/prettier */

interface ResponseParams<T>{
    data?:{
        [key: string]: T;
    }
    message?: string;
}

export class ResponseProvider{
   static getSuccessResponse<T>({
    data,
    message = "request processed successfully"
   }:ResponseParams<T>){
    return {
        status:"success",
        data,
        message
    }
   }
}