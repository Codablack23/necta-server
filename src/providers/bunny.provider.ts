/* eslint-disable prettier/prettier */
/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { ENVIRONMENT } from 'src/config/env.config';
import { StorageAdapter } from 'src/types';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class BunnyStorageProvider implements StorageAdapter {

    // Base Bunny CDN storage endpoint
    private storageEndpoint = 'https://storage.bunnycdn.com';

    // Your configured storage zone name (must match dashboard setup)
    private storageZoneName = 'nectere-storage';

    // Optional: Zone ID for reference (not used here)
    private storageZoneId = '1081696';

    /**
     * Generates a public download URL for a file
     * @param fileName - The complete filename including path
     * @param path - Optional subfolder path (defaults to "uploads")
     * @returns Public CDN-accessible URL
     */
    private generateDownloadURL(fileName: string, path = 'uploads'): string {
        return `https://${this.storageZoneName}.b-cdn.net/${path}/${fileName}`;
    }

    /**
     * Generates the internal Bunny upload endpoint URL
     * @param fileName - The full name to store the file as
     * @param path - Optional subfolder path (defaults to "uploads")
     * @returns Fully qualified upload URL for the Bunny storage endpoint
     */
    private generateUploadURL(fileName: string, path = 'uploads'): string {
        return `${this.storageEndpoint}/${this.storageZoneName}/${path}/${fileName}`;
    }

    /**
     * Uploads a file buffer to BunnyCDN storage
     * @param file - The file uploaded via Multer (in memory)
     * @returns The public URL to access the uploaded file
     */
    async upload(file: Express.Multer.File): Promise<string> {
        // Generate a UUID-based file name for uniqueness
        const fileId = uuidv4();
        const sanitized = file.originalname
            .replace(/\s+/g, "_")       // replace spaces
            .replace(/[^a-zA-Z0-9._-]/g, ""); // remove unsafe symbols

        const fileName = `${fileId}_${Date.now()}_${sanitized}`;

        console.log({fileName})


        // Construct upload URL
        const uploadURL = this.generateUploadURL(fileName);

        // Perform HTTP PUT upload to Bunny storage
        await axios.put(uploadURL, file.buffer, {
            headers: {
                'AccessKey': ENVIRONMENT.STORAGE.BUNNY_ACCESS_KEY, // Your Bunny Access Key
                'Content-Type': file.mimetype, // Use correct file MIME type
            },
        });

        // Return public access URL after successful upload
        return this.generateDownloadURL(fileName);
    }

    /**
     * Stub for delete functionality (intentionally left out)
     * Just satisfies the abstract StorageAdapter interface
     */
    async delete(filePathOrUrl: string): Promise<void> {
        // Intentionally not implemented
        console.log(`Delete called with: ${filePathOrUrl}`);
    }
}
