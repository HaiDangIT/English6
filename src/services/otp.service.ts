import { prisma } from "../config/database.js";
import { EmailService } from "./email.service.js";

export class OtpService {
  private emailService: EmailService;

  constructor() {
    this.emailService = new EmailService();
  }

  /**
   * Generate a 6-digit OTP code
   */
  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * Create and send OTP to user's email
   */
  async createAndSendOTP(email: string): Promise<void> {
    // Generate OTP code
    const code = this.generateOTP();

    // Calculate expiration time
    const expiresAt = new Date();
    const expiryMinutes = parseInt(process.env.OTP_EXPIRY_MINUTES || "5");
    expiresAt.setMinutes(expiresAt.getMinutes() + expiryMinutes);

    // Save to database
    await prisma.otp.create({
      data: {
        email,
        code,
        expiresAt,
      },
    });

    // Send OTP via email
    await this.emailService.sendOTP(email, code);

    console.log(
      `📧 OTP sent to ${email}, expires at ${expiresAt.toISOString()}`
    );
  }

  /**
   * Verify OTP code for a given email
   */
  async verifyOTP(email: string, code: string): Promise<boolean> {
    const otp = await prisma.otp.findFirst({
      where: {
        email,
        code,
        isUsed: false,
        expiresAt: {
          gt: new Date(), // Must not be expired
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!otp) {
      console.log(`❌ Invalid or expired OTP for ${email}`);
      return false;
    }

    // Mark OTP as used
    await prisma.otp.update({
      where: { otpId: otp.otpId },
      data: { isUsed: true },
    });

    console.log(`✅ OTP verified successfully for ${email}`);
    return true;
  }

  /**
   * Clean up expired OTPs (for maintenance/cronjob)
   */
  async cleanupExpiredOTPs(): Promise<number> {
    const result = await prisma.otp.deleteMany({
      where: {
        OR: [
          {
            expiresAt: {
              lt: new Date(),
            },
          },
          {
            isUsed: true,
            createdAt: {
              lt: new Date(Date.now() - 24 * 60 * 60 * 1000), // Used OTPs older than 24 hours
            },
          },
        ],
      },
    });

    console.log(`🧹 Cleaned up ${result.count} expired/used OTPs`);
    return result.count;
  }

  /**
   * Check if user can request new OTP (rate limiting)
   */
  async canRequestOTP(
    email: string
  ): Promise<{ allowed: boolean; message?: string }> {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    const recentOtpCount = await prisma.otp.count({
      where: {
        email,
        createdAt: {
          gte: oneHourAgo,
        },
      },
    });

    const maxRequestsPerHour = parseInt(
      process.env.OTP_MAX_REQUESTS_PER_HOUR || "3"
    );

    if (recentOtpCount >= maxRequestsPerHour) {
      return {
        allowed: false,
        message: `Bạn đã yêu cầu quá nhiều mã OTP. Vui lòng thử lại sau 1 giờ.`,
      };
    }

    return { allowed: true };
  }
}
