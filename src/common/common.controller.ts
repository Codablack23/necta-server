/* eslint-disable prettier/prettier */
import { Controller, Get, Post, UploadedFile, UseInterceptors,Body, Query } from '@nestjs/common';
import { CommonService } from './common.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { FileSizeValidationPipe } from './pipes/common.upload-pipe';
import { ResponseProvider } from 'src/providers/response.provider';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PaystackProvider } from 'src/providers/paystack.provider';
import { VerifyAccountDto } from './dto';
import { MapsProvider } from 'src/providers/maps.provider';

@ApiTags('Common') // Group this under 'Common' in Swagger UI
@Controller('common')
export class CommonController {
  constructor(private readonly commonService: CommonService) {}

  /**
   * Handles file uploads from the frontend.
   * Endpoint: POST /common/uploads
   * Accepts single file as 'file' in multipart/form-data.
   */
  @Post('uploads')
  @ApiOperation({ summary: 'Upload a file' })
  @ApiConsumes('multipart/form-data') // Tells Swagger this expects multipart upload
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary', // This shows file input in Swagger
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 25 * 1024 * 1024,
      },
    }),
  ) // Uses multer to handle file upload
  async uploadFile(
    @UploadedFile(new FileSizeValidationPipe()) file: Express.Multer.File,
  ) {
    try {
      const upload_url = await this.commonService.uploadFile(file);

      const response = ResponseProvider.getSuccessResponse({
        data: { upload_url },
        message: 'File uploaded successfully',
      });

      return response;
    } catch (error) {
      throw error;
    }
  }

  @Get('banks')
  getBanks() {
    return PaystackProvider.getBanks();
  }
  @Post('banks/verify')
  @ApiBody({ type: VerifyAccountDto })
  verifyAccountDetails(@Body() verifyBankDto: VerifyAccountDto) {
    console.log({ verifyBankDto });

    return PaystackProvider.verifyAccountDetails(
      verifyBankDto.account_number,
      verifyBankDto.bank_code,
    );
  }

  @Get('places')
  async getPlaces(@Query('search_text') searchText?: string) {
    return MapsProvider.getPlaces(searchText);
  }
}


