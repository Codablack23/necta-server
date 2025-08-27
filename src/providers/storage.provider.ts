/* eslint-disable prettier/prettier */

import { Injectable } from "@nestjs/common";
import { StorageAdapter } from "src/types";

@Injectable()
export class StorageProvider{
    constructor(private readonly storageInstance:StorageAdapter) {}
    async uploadFile(file:Express.Multer.File){
        return this.storageInstance.upload(file)
    }
}