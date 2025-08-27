/* eslint-disable prettier/prettier */

import { Injectable } from "@nestjs/common";

@Injectable()
export abstract class StorageAdapter {
  abstract upload(file: Express.Multer.File): Promise<string>;
  abstract delete(filePathOrUrl: string): Promise<void>;
}
