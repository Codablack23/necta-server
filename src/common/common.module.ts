/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { CommonService } from './common.service';
import { CommonController } from './common.controller';
import { StorageProvider } from 'src/providers/storage.provider';
import { StorageAdapter } from 'src/types';
import { BunnyStorageProvider } from 'src/providers/bunny.provider';

@Module({
  controllers: [CommonController],
  providers: [
    CommonService,
    {
      provide:StorageAdapter,
      useClass:BunnyStorageProvider,
    },
    StorageProvider,

  ],
})
export class CommonModule {}
