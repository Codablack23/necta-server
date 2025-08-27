/* eslint-disable prettier/prettier */

import { ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {

    constructor(
        @InjectRepository(UserEntity)
        private userRepository:Repository<UserEntity>
    ) {
        super();
    }

    canActivate(context: ExecutionContext) {
        // Add your custom authentication logic here
        // for example, call super.logIn(request) to establish a session.
    
        // Add database user lookup and attach to request
        

        return super.canActivate(context);



       
    }

    handleRequest(err, user) {
        // You can throw an exception based on either "info" or "err" arguments
        
        if (err || !user) {
            throw err || new UnauthorizedException({ status: "failed", message: "sorry you are not logged in" });
        }

        return user

    }
}
