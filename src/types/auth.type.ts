/* eslint-disable prettier/prettier */
import { Request } from "express";
import { UserEntity } from "src/entities/user.entity";

export interface Data{
    [key: string]: any;
}

export type AuthUser = Omit<UserEntity, "password">

export type AuthRequest = Request & { user:AuthUser}