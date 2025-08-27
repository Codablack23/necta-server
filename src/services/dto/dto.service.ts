/* eslint-disable prettier/prettier */

import { ApiProperty } from "@nestjs/swagger";
import { ArrayMinSize, ArrayNotEmpty, IsArray, IsNotEmpty, IsString, Length } from "class-validator";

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