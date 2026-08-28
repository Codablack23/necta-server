/* eslint-disable prettier/prettier */

import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { ArrayMinSize, ArrayNotEmpty, IsArray, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Length, ValidateNested } from "class-validator";
import { AttachmentType } from "src/types";

export class AddServiceDescriptionDto {
    @IsNotEmpty()
    @IsString()
    @Length(10)
    @ApiProperty({
        example:"Lorem ipsum dolor",
        name: "description",
        type:"string"
    })
    description: string
}
export class AddServiceBannerDto {
    @IsNotEmpty()
    @IsString()
    @Length(10)
    @ApiProperty({
        example:"https://unsplash.com/photos/a-freediver-ascends-in-the-deep-blue-ocean-DbYga9Ot9sU",
        name: "banner_url",
        type:"string"
    })
    banner_url: string
}

export class LicenseFileDto {
  @ApiProperty({
    example: 'image/jpeg',
  })
  @IsNotEmpty()
  @IsString()
  file_type: string;

  @ApiProperty({
    example: AttachmentType.IMAGE,
    enum: AttachmentType,
  })
  @IsNotEmpty()
  @IsEnum(AttachmentType)
  type: AttachmentType;

  @ApiProperty({
    example: 'professional-license.jpg',
  })
  @IsNotEmpty()
  @IsString()
  file_name: string;

  @ApiProperty({
    example: 204800,
  })
  @IsNotEmpty()
  @IsNumber()
  file_size: number;

  @ApiProperty({
    example: 30,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  file_duration?: number;

  @ApiProperty({
    example: 'https://example.com/professional-license.jpg',
  })
  @IsNotEmpty()
  @IsString()
  file_url: string;
}

export class AddLicenseDto {
  @ApiProperty({
    type: [LicenseFileDto],
    minItems: 1,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => LicenseFileDto)
  licenses: LicenseFileDto[];
}

export class AddPastJobDto {
    @IsNotEmpty()
    @IsString()
     @ApiProperty({
        example:"Lorem",
        name: "title",
        type:"string"
    })
    title: string

    @IsNotEmpty()
    @IsString()
    @Length(10)
     @ApiProperty({
        example:"Lorem ipsum dolor",
        name: "description",
        type:"string"
    })
    description: string

    @IsNotEmpty()
    @IsArray({ message: "Please provide an array of images" })
    @ArrayNotEmpty({ message: "Please provide at least 1 image" })
    @ArrayMinSize(1, { message: "Please provide atleast 1 image" })
     @ApiProperty({
        example:["https://unsplash.com/photos/a-freediver-ascends-in-the-deep-blue-ocean-DbYga9Ot9sU"],
        name: "images",
        type:"array"
    })
    images: string[]
}