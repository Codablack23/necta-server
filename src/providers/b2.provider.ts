/* eslint-disable prettier/prettier */
import { Injectable } from "@nestjs/common";
import { StorageAdapter } from "src/types/storage.type";
import B2 from "backblaze-b2"
import { v4 } from "uuid";
import { ENVIRONMENT } from "src/config/env.config";

@Injectable()
export class BackblazeStorageProvider implements StorageAdapter {
    private b2Instance: B2;

    constructor() {
        this.b2Instance = new B2({
            applicationKey: ENVIRONMENT.STORAGE.BACKBLAZE_STORAGE_APP_KEY,
            applicationKeyId: ENVIRONMENT.STORAGE.BACKBLAZE_STORAGE_APP_KEY_ID,
        });
    }

    async upload(file: Express.Multer.File) {
        await this.b2Instance.authorize();

        const fileId = v4();
        const fileName = `uploads/${fileId}-${file.originalname}`; // optional: add subdir & keep ext

        const { data: uploadData } = await this.b2Instance.getUploadUrl({
            bucketId: ENVIRONMENT.STORAGE.BACKBLAZE_STORAGE_BUCKET_ID,
        });

        const uploadRes = await this.b2Instance.uploadFile({
            uploadUrl: uploadData.uploadUrl,
            uploadAuthToken: uploadData.authorizationToken,
            fileName,
            data: file.buffer,
            mime: file.mimetype,
        });

        console.log(uploadRes.data);

        const publicUrl = `${ENVIRONMENT.STORAGE.BACKBLAZE_STORAGE_BUCKET_ENDPOINT}/${fileName}`;
        return publicUrl;
    }

    async delete(fileUrl: string) {
        console.log(fileUrl);
    }
}
