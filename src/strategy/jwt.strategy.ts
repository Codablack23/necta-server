/* eslint-disable prettier/prettier */

import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ENVIRONMENT } from 'src/config/env.config';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { Repository } from 'typeorm';
import { UtilsProvider } from 'src/providers/utils.provider';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        @InjectRepository(UserEntity)
        private userRepository: Repository<UserEntity>
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: ENVIRONMENT.SECRETS.JWT_SECRET,
        });
    }

    async validate(payload: any) {
        const userAccount = await this.userRepository.findOne({
            where: {
                id: payload?.id
            },
            relations:{
                client_profile:true,
                worker_profile:{
                    jobs:true
                },
                contractor_profile:{
                    jobs:true
                },
                kyc:true,
                wallet:true,
                admin_profile:true,
                location:true,
                permissions:true
            }
        })

        if (!userAccount) {
            throw new UnauthorizedException({ status: "failed", message: "Invalid user account" });
        }

        const user = UtilsProvider.removePasswordFromUserObject(userAccount)

        return user
    }
}
