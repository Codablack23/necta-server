/* eslint-disable prettier/prettier */
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from './dto/auth.dto';
import { AuthGuard } from '@nestjs/passport';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { ResponseProvider } from 'src/providers/response.provider';
import { ApiBearerAuth, ApiBody } from '@nestjs/swagger';



@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get()
  getAuthStatus(@Request() request: Request & { user: any }) {
    const user = request.user
    return ResponseProvider.getSuccessResponse({
      data: { user },
      message: "you are currently logged in"
    })
  }

  @UseGuards(AuthGuard("local"))
  @ApiBody({ type:CreateUserDto})
  @Post("login")
  login(@Body() createUserDto: CreateUserDto, @Request() req:any) {
    return this.authService.loginUser(req.user);
  }

  @Post("logout")
  logout() {
  }

  @Post("register")
  async register(@Body() createUserDto: CreateUserDto) {
    const response =  await this.authService.register(createUserDto);
    return response;
  }

  @Post("otp-verification")
  generateOtp(@Param("otp") otp: string) {
    return otp
  }

  @Post("otp-verification/:otp")
  verifyOtp(@Param("otp") otp: string) {
    return otp
  }

  @Post("forgot-password")
  initiateForgotPassword(@Body() createUserDto: CreateUserDto) {
    return this.authService.register(createUserDto);
  }

  @Post("reset-password")
  resetPassword(@Body() createUserDto: CreateUserDto) {
    return this.authService.register(createUserDto);
  }

  @Post("email-verification")
  sendEmailVerification(@Body() createUserDto: CreateUserDto) {
    return this.authService.register(createUserDto);
  }
}
