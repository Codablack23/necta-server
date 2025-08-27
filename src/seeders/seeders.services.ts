/* eslint-disable prettier/prettier */
/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContractorEntity } from 'src/entities/contractor.entity';
import { WorkerEntity } from 'src/entities/worker.entity';
import { UserEntity } from 'src/entities/user.entity';
import { KycEntity } from 'src/entities/kyc.entity';
import { WalletEntity } from 'src/entities/wallet.entity';
import { AccountType, UserStatus, AuthType } from 'src/types/accounts.type';
import * as bcrypt from 'bcrypt';
import { AppData } from 'src/data/data.services';
import { IdType } from 'src/types';

@Injectable()
export class WorkerSeeder {
  constructor(
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,

    @InjectRepository(WorkerEntity)
    private workerRepo: Repository<WorkerEntity>,

    @InjectRepository(ContractorEntity)
    private contractorRepo: Repository<ContractorEntity>,

    @InjectRepository(KycEntity)
    private kycRepo: Repository<KycEntity>,

    @InjectRepository(WalletEntity)
    private walletRepo: Repository<WalletEntity>,
  ) {}

  async seedContractorsAndWorkersFull() {
    const people = AppData.serviceProviders

    for (let i = 0; i < people.length; i++) {
      const p = people[i];

      const user = this.userRepo.create({
        email: p.email,
        password: await bcrypt.hash('@Password123', 10),
        account_type: p.type === 'contractor' ? AccountType.CONTRACTOR : AccountType.WORKER,
        status: UserStatus.ACTIVE,
        auth_type: AuthType.FORM,
        email_verified: true
      });
      await this.userRepo.save(user);

      await this.kycRepo.save(this.kycRepo.create({
        id_type : IdType.NIN,
        id_number: `${p.type === 'contractor' ? 'NIN-C' : 'PVC-W'}-${i}-${Date.now()}`,
        is_verified: true,
        user
      }));

      await this.walletRepo.save(this.walletRepo.create({
        user,
        currency: 'NGN'
      }));

      if (p.type === 'contractor') {
        await this.contractorRepo.save(this.contractorRepo.create({
          firstname: p.firstname,
          lastname: p.lastname,
          phone_number: p.phone_number,
          
          country: p.country,
          engineering_type: i % 2 === 0 ? 'Electrical' : 'Mechanical',
          license: [{
            number: `LIC-${i}-${Date.now()}`,
            issued: new Date().toISOString(),
          }],
          profile_picture: `https://picsum.photos/seed/contractor${i}/200/200`,
          user
        }));
      } else {
        await this.workerRepo.save(this.workerRepo.create({
          firstname: p.firstname,
          lastname: p.lastname,
          phone_number: p.phone_number,
          country: p.country,
          skills: ['Plumbing', 'Painting', 'Carpentry'].slice(0, (i % 3) + 1),
          profile_picture: `https://picsum.photos/seed/worker${i}/200/200`,
          user
        }));
      }
    }

    console.log('✅ Seeded 10 contractors and 10 workers with KYC and wallets');
  }
}
