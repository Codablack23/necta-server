/* eslint-disable prettier/prettier */
import { BadRequestException } from "@nestjs/common";
import { ValidationError } from "class-validator";

interface ErrorsObject{
    [key: string]: string;
}

export const useValidationException = (validationErrors:ValidationError[])=>{

    const errors:ErrorsObject = {};

    for(const error of validationErrors){
        const constraints = Object.keys(error.constraints)
        errors[error.property] = error.constraints[constraints[0]]
    }

    return new BadRequestException({
        errors,
        status:"failed",
        message:errors[Object.keys(errors)[0]],
        data:null
    })
}