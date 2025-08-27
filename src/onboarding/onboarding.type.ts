/* eslint-disable prettier/prettier */
import {Request} from "@nestjs/common";
import { AuthUser } from "src/types";

export type OnboardingRequest = Request & { user:AuthUser}

