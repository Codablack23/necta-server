/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { StorageProvider } from 'src/providers/storage.provider';

@Injectable()
export class CommonService {
  // Injects the generic StorageProvider which internally delegates to a specific storage adapter
  constructor(private readonly storageProvider: StorageProvider) {}

  /**
   * Uploads a file using the configured storage provider.
   * @param file - The file object received via Multer
   * @returns The public URL to the uploaded file
   */
  async uploadFile(file: Express.Multer.File): Promise<string> {
    const fileUrl = await this.storageProvider.uploadFile(file);
    return fileUrl;
  }
}
