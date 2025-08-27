/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto, ForgotPasswordDto, GoogleLoginDto, ResetPasswordDto, VerifyForgotPasswordDto } from '../dto/auth.dto';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import * as bcrypt from 'bcrypt';
import { OnboardingProvider } from 'src/providers/onboarding.provider';
import { OtpService } from './otp.service';
import { MailProvider } from 'src/providers/mailer.provider';
import { GoogleAuthService } from './oauth.service';


@Injectable()
export class AuthService {

  constructor(
    @InjectRepository(UserEntity)
    private userReposiory: Repository<UserEntity>,
    private jwtService: JwtService,
    private onboardingProvider: OnboardingProvider,
    private otpService:OtpService,
    private googleAuthService:GoogleAuthService,
  ) { }

  async register(createUserDto: CreateUserDto) {
    await this.checkForExistingUser(createUserDto.email)

    const newUserInstance = await this.userReposiory.create({
      ...createUserDto
    })

    const newUser = await this.userReposiory.save(newUserInstance)

    const user = this.removePasswordFromUserObject(newUser)

    const res = await this.loginUser(user)

    return ResponseProvider.getSuccessResponse({
      data: res.data,
      message: "registration completed successfully"
    })
  }

  async loginUser(user: any) {
    const token = this.jwtService.sign(user)
    const onboarding = this.onboardingProvider.getOnboardingStatus(user)


    const userData = { ...user }
    if (!onboarding.completed) {
      userData.onboarding = onboarding
    }


    return ResponseProvider.getSuccessResponse({
      data: {
        token,
        user: userData
      },
      message: "Login successfull"
    })
  }
  sendEmailVerification() {
    return `This action returns all auth`;
  }
  verifyEmail() {
    return `This action returns all auth`;
  }

  async checkForExistingUser(email: string) {
    const user = await this.userReposiory.findOne({
      where: { email }
    })
    if (user) {
      throw new BadRequestException({ status: "failed", message: "user already exist" })
    }
  }
  async verifyUser(userId: string) {
    await this.userReposiory.update({ id: userId }, { email_verified: true })
  }

  private removePasswordFromUserObject<T extends Record<string, any>>(object: T) {
    return Object.keys(object).reduce((acc, key) => {
      if (key !== "password") {
        acc[key as Exclude<keyof T, "password">] = object[key]
      }
      return acc
    }, {} as Omit<T, "password">)
  }


  async validateLoginDetails(createUserDto: CreateUserDto) {
    const user = await this.userReposiory.findOne({
      where: { email: createUserDto.email },
      relations: {
        client_profile: true,
        worker_profile: true,
        contractor_profile: true,
        kyc: true,
        wallet: true
      }
    })

    if (!user) throw new UnauthorizedException({
      status: "failed",
      message: "user does not exist"
    })

    const isPasswordValid = await bcrypt.compare(createUserDto.password, user.password)
    if (!isPasswordValid) {
      throw new UnauthorizedException({
        status: "failed",
        message: "incorrect credentials please check your details and try again"
      })
    }

    return this.removePasswordFromUserObject(user)

  }

  async forgotPassword(forgotPasswordDto:ForgotPasswordDto){

    const user = await this.userReposiory.findOne({
      where:{
        email:forgotPasswordDto.email
      }
    })

    if(!user) throw new BadRequestException("User does not exist")

    const otp = await this.otpService.generateOtp(user);
      await MailProvider.sendMail({
          to:user.email,
          subject:"Forgot Password",
          html:`<p>Your Otp is ${otp} this expires in 10 minutes</p>`
        })

    return ResponseProvider.getSuccessResponse({
      data:{
        email:forgotPasswordDto.email,
      },
      message:"Forgot password request send successfully"
    })
  }

  async loginWithGoogle(googleLoginDto:GoogleLoginDto){

    const payload = await this.googleAuthService.verifyGoogleToken(googleLoginDto.access_token)
    const user = await this.userReposiory.findOne({
      where:{
        email:payload.email
      }
    })
    if(user){
      return this.loginUser(user)
    }
    const newUserInstance = this.userReposiory.create({
      email:user.email,
      password:user.email
    })
    const newUser = await this.userReposiory.save(newUserInstance)
    return this.loginUser(newUser);


  }

  async verifyForgotPasswordOtp(verifyOtpDto:VerifyForgotPasswordDto){

     const user = await this.userReposiory.findOne({
      where:{
        email:verifyOtpDto.email
      }
    })

    if(!user) throw new BadRequestException("Invalid Otp, code not exist");
    

    await this.otpService.verifyOtp(user.id,verifyOtpDto.otp)

    return ResponseProvider.getSuccessResponse({
      data:{
        email:verifyOtpDto.email,
      },
      message:"Otp verified request sent successfully"
    })

  }

  async resetPassword(resetPasswordDto:ResetPasswordDto){

    const user = await this.userReposiory.findOne({
      where:{
        email:resetPasswordDto.email
      }
    })

    if(!user) throw new BadRequestException("Invalid Otp code not exist");

    await this.otpService.validateOtp(user.id,resetPasswordDto.otp)

    const newPassword = await bcrypt.hash(resetPasswordDto.password,10)

    user.password = newPassword

    await this.userReposiory.save(user);
    await this.otpService.invalidateOtp(user.id)

    return ResponseProvider.getSuccessResponse({
      data:{
        email:resetPasswordDto.email
      },
      message:"Password Reset successfully"
    })

  }
}
