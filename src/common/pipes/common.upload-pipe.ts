/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class FileSizeValidationPipe implements PipeTransform {
  private readonly maxSizeInBytes = 5 * 1024 * 1024; // 5MB

  transform(value: Express.Multer.File) {

    if (!value) {
      console.log("No file uploaded");
      throw new BadRequestException('No file uploaded');

    }

    if (value.size > this.maxSizeInBytes) {
      console.log("File is too large. Maximum size is 5MB");

      throw new BadRequestException(`File is too large. Maximum size is 5MB`);
    }

    return value;
  }
}
