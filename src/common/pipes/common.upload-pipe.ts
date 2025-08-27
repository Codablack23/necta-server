/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class FileSizeValidationPipe implements PipeTransform {
  private readonly maxSizeInBytes = 25 * 1024 * 1024; // 5MB

  transform(value: Express.Multer.File) {

    if (!value) {
      console.log("No file uploaded");
      throw new BadRequestException('No file uploaded');

    }

    if (value.size > this.maxSizeInBytes) {
      console.log("File is too large. Maximum size is 25MB");

      throw new BadRequestException(`File is too large. Maximum size is 25MB`);
    }

    return value;
  }
}
