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
    const people = [
      { firstname: 'Kelechi', lastname: 'Yakubu', email: 'kelechi.yakubu.613cb2@test.org', country: 'Egypt', phone_number: '+208022364064', type: 'contractor' },
      { firstname: 'Ngozi', lastname: 'Usman', email: 'ngozi.usman.7e1e36@example.com', country: 'South Africa', phone_number: '+278078116922', type: 'contractor' },
      { firstname: 'Tunde', lastname: 'Okafor', email: 'tunde.okafor.102914@mail.com', country: 'Egypt', phone_number: '+208023555533', type: 'contractor' },
      { firstname: 'Hadiza', lastname: 'Balogun', email: 'hadiza.balogun.2ddc32@test.org', country: 'Ghana', phone_number: '+2338055558492', type: 'contractor' },
      { firstname: 'Tunde', lastname: 'Yakubu', email: 'tunde.yakubu.18d465@test.org', country: 'Ghana', phone_number: '+2338018912137', type: 'contractor' },
      { firstname: 'Amina', lastname: 'Yakubu', email: 'amina.yakubu.32dbd0@mail.com', country: 'Ghana', phone_number: '+2338017678689', type: 'contractor' },
      { firstname: 'Amina', lastname: 'Usman', email: 'amina.usman.f79df5@test.org', country: 'Egypt', phone_number: '+208078424667', type: 'contractor' },
      { firstname: 'Ifeanyi', lastname: 'Nwankwo', email: 'ifeanyi.nwankwo.d4a597@mail.com', country: 'Egypt', phone_number: '+208066068880', type: 'contractor' },
      { firstname: 'Emeka', lastname: 'Danladi', email: 'emeka.danladi.dac637@mail.com', country: 'Egypt', phone_number: '+208055522241', type: 'contractor' },
      { firstname: 'Kelechi', lastname: 'Danladi', email: 'kelechi.danladi.2e6905@mail.com', country: 'Egypt', phone_number: '+208088543239', type: 'contractor' },
      { firstname: 'Amina', lastname: 'Eze', email: 'amina.eze.35783e@mail.com', country: 'South Africa', phone_number: '+278074804521', type: 'worker' },
      { firstname: 'Kelechi', lastname: 'Usman', email: 'kelechi.usman.7330a2@mail.com', country: 'South Africa', phone_number: '+278010224800', type: 'worker' },
      { firstname: 'Tunde', lastname: 'Usman', email: 'tunde.usman.da79e5@example.com', country: 'Kenya', phone_number: '+2548076041063', type: 'worker' },
      { firstname: 'Zainab', lastname: 'Eze', email: 'zainab.eze.6d5750@mail.com', country: 'South Africa', phone_number: '+278043067854', type: 'worker' },
      { firstname: 'Ngozi', lastname: 'Balogun', email: 'ngozi.balogun.27b9dc@test.org', country: 'Ghana', phone_number: '+2338080054269', type: 'worker' },
      { firstname: 'Ngozi', lastname: 'Eze', email: 'ngozi.eze.b89032@mail.com', country: 'Nigeria', phone_number: '+2348027768364', type: 'worker' },
      { firstname: 'Ngozi', lastname: 'Okafor', email: 'ngozi.okafor.c23e01@test.org', country: 'Ghana', phone_number: '+2338049912537', type: 'worker' },
      { firstname: 'Hadiza', lastname: 'Yakubu', email: 'hadiza.yakubu.0b3c79@example.com', country: 'South Africa', phone_number: '+278061355451', type: 'worker' },
      { firstname: 'Tunde', lastname: 'Nwankwo', email: 'tunde.nwankwo.36a469@test.org', country: 'South Africa', phone_number: '+278019588745', type: 'worker' },
      { firstname: 'Fatima', lastname: 'Ibrahim', email: 'fatima.ibrahim.1ae3dd@mail.com', country: 'Nigeria', phone_number: '+2348062322033', type: 'worker' }
    ];

    for (let i = 0; i < people.length; i++) {
      const p = people[i];

      const user = this.userRepo.create({
        email: p.email,
        password: await bcrypt.hash('password123', 10),
        account_type: p.type === 'contractor' ? AccountType.CONTRACTOR : AccountType.WORKER,
        status: UserStatus.ACTIVE,
        auth_type: AuthType.FORM,
        email_verified: true
      });
      await this.userRepo.save(user);

      await this.kycRepo.save(this.kycRepo.create({
        id_type: p.type === 'contractor' ? 'National ID' : 'Voter Card',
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
          license: {
            number: `LIC-${i}-${Date.now()}`,
            issued: new Date().toISOString(),
          },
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
