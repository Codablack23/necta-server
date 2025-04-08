/* eslint-disable prettier/prettier */


import { UserEntity } from "src/entities/user.entity";

export interface Data{
    [key: string]: any;
}

export type AuthUser = Omit<UserEntity, "password">