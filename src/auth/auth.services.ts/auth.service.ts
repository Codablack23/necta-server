/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto } from '../dto/auth.dto';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import * as bcrypt from 'bcrypt';
import { OnboardingProvider } from 'src/providers/onboarding.provider';


@Injectable()
export class AuthService {

  constructor(
    @InjectRepository(UserEntity)
    private userReposiory: Repository<UserEntity>,
    private jwtService: JwtService,
    private onboardingProvider:OnboardingProvider
  ) { }

  async register(createUserDto: CreateUserDto) {
    await this.checkForExistingUser(createUserDto.email)

    const newUserInstance = await this.userReposiory.create({
      ...createUserDto
    })

    const newUser = await this.userReposiory.save(newUserInstance)

    const user = this.removePasswordFromUserObject(newUser)

    const data = await this.loginUser(user)
    const onboarding = this.onboardingProvider.getOnboardingStatus(user)

    return ResponseProvider.getSuccessResponse({
      data:{
        ...data,
        user:{
          ...data.user,
          onboarding,
        }
      },
      message: "registration completed successfully"
    })
  }

  async loginUser(user: any) {
    const token = this.jwtService.sign(user)
    const onboarding = this.onboardingProvider.getOnboardingStatus(user)

    return {
      token,
      user:{
        ...user,
        onboarding,
      }
    }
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
    const user = await this.userReposiory.update({ id:userId },{ email_verified:true })
    if (user) {
      throw new BadRequestException({ status: "failed", message: "user already exist" })
    }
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
      where: { email: createUserDto.email }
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
}
