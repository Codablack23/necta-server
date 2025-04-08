/* eslint-disable prettier/prettier */
import {Request} from "@nestjs/common";
import { UserEntity } from "src/entities/user.entity";

export type OnboardingRequest = Request & { user:Omit<UserEntity,"password">}