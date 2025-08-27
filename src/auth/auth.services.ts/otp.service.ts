/* eslint-disable prettier/prettier */
import { Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, LessThan } from "typeorm";
import { OtpEntity } from "src/entities/otp.entity";
import { UserEntity } from "src/entities/user.entity";
import * as bcrypt from "bcrypt";
import { randomInt } from "crypto";

@Injectable()
export class OtpService {
  constructor(
    @InjectRepository(OtpEntity)
    private readonly otpRepository: Repository<OtpEntity>,
  ) {}

  private OTP_EXPIRATION_MINUTES = 10;

  /**
   * Generates a new OTP, invalidates expired or verified ones
   */
  async generateOtp(user: UserEntity): Promise<string> {
    const otpCode = randomInt(1000, 9999).toString();

    // Delete expired or verified OTPs before generating a new one
    await this.otpRepository.delete({
      user: { id: user.id },
      verified: true,
    });

    await this.otpRepository.delete({
      user: { id: user.id },
      expires_at: LessThan(new Date()),
    });

    const hashedOtp = await bcrypt.hash(otpCode, 10);

    const expiresAt = new Date(Date.now() + this.OTP_EXPIRATION_MINUTES * 60 * 1000);

    await this.otpRepository.save(
      this.otpRepository.create({
        otp_hash: hashedOtp,
        user,
        expires_at: expiresAt,
      }),
    );

    return otpCode;
  }

  /**
   * Verifies the OTP
   */
  async verifyOtp(userId: string, code: string): Promise<void> {
    const otpEntry = await this.otpRepository.findOne({
      where: {
        user: { id: userId },
        verified: false,
      },
      order: { created_at: "DESC" },
      relations: ["user"],
    });

    if (!otpEntry) throw new NotFoundException("OTP not found");

    if (otpEntry.expires_at < new Date()) {
      throw new UnauthorizedException("OTP has expired");
    }

    const isMatch = await bcrypt.compare(code, otpEntry.otp_hash);
    if (!isMatch) {
      throw new UnauthorizedException("Invalid OTP");
    }

    otpEntry.verified = true;
    await this.otpRepository.save(otpEntry);
  }
async validateOtp(userId: string, code: string): Promise<void> {
    const otpEntry = await this.otpRepository.findOne({
      where: {
        user: { id: userId },
        verified: true,
      },
      order: { created_at: "DESC" },
      relations: ["user"],
    });

    console.log({userId,otpEntry})

    if (!otpEntry) throw new NotFoundException("OTP not found");

    if (otpEntry.expires_at < new Date()) {
      throw new UnauthorizedException("OTP has expired");
    }

    const isMatch = await bcrypt.compare(code, otpEntry.otp_hash);
    if (!isMatch) {
      throw new UnauthorizedException("Invalid OTP");
    }

  }

  /**
   * Invalidates (deletes) all OTPs after successful use
   */
  async invalidateOtp(userId: string): Promise<void> {
    await this.otpRepository.delete({ user: { id: userId } });
  }

  /**
   * (Optional) Cleanup cron — can be called by a scheduler to remove stale OTPs
   */
  async cleanExpiredOtps(): Promise<void> {
    await this.otpRepository.delete({
      expires_at: LessThan(new Date()),
    });
  }
}
