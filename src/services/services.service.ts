/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import { AccountType } from 'src/types';
import { In, Repository } from 'typeorm';
import { WorkerSeeder } from '../seeders/seeders.services';

@Injectable()
export class ServicesService {
    constructor(
        @InjectRepository(UserEntity)
        private userRepository:Repository<UserEntity>,
        private readonly workerSeeder:WorkerSeeder
    ){}
    async getAllServices(){

        const servicesRes = await this.userRepository.find({
            where:{
                account_type:In([AccountType.CONTRACTOR,AccountType.WORKER])
            },
            relations:{
                contractor_profile:true,
                worker_profile:true
            }
        })

        const services = servicesRes.map(service=>{
            return {
                service_type:service.account_type,
                profile:(service.worker_profile ?? service.contractor_profile)
            }
        })

        return ResponseProvider.getSuccessResponse({
            data:{services},
            message:"services retrieved successfully"
        })
    }

    async seedServiceList(){
        await this.workerSeeder.seedContractorsAndWorkersFull()
        return ResponseProvider.getSuccessResponse({
            message:"service list seeded successfully"
        })
    }
}
