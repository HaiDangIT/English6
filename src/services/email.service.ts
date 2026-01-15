import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";

export class EmailService {
  private transporter: Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || "smtp.gmail.com",
      port: parseInt(process.env.EMAIL_PORT || "587"),
      secure: false, // true cho port 465, false cho các port khác
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  async sendOTP(email: string, otp: string): Promise<void> {
    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: "Mã OTP đăng nhập - English 6",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0;">
            <h2 style="color: white; margin: 0; text-align: center;">Xác Thực Đăng Nhập</h2>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
            <p style="font-size: 16px; color: #333; margin-bottom: 20px;">Xin chào,</p>
            <p style="font-size: 16px; color: #333; margin-bottom: 20px;">
              Đây là mã OTP để đăng nhập vào hệ thống English 6:
            </p>
            <div style="background: white; padding: 20px; border-radius: 8px; text-align: center; margin: 30px 0;">
              <h1 style="color: #667eea; font-size: 42px; letter-spacing: 8px; margin: 0; font-weight: bold;">
                ${otp}
              </h1>
            </div>
            <p style="font-size: 14px; color: #666; margin-bottom: 20px;">
              ⏰ Mã này có hiệu lực trong <strong style="color: #e74c3c;">${
                process.env.OTP_EXPIRY_MINUTES || "5"
              } phút</strong>.
            </p>
            <p style="font-size: 14px; color: #666; margin-bottom: 20px;">
              🔒 Vui lòng không chia sẻ mã này với bất kỳ ai.
            </p>
            <div style="border-top: 2px solid #e0e0e0; margin-top: 30px; padding-top: 20px;">
              <p style="color: #999; font-size: 12px; text-align: center; margin: 0;">
                Nếu bạn không yêu cầu mã này, vui lòng bỏ qua email này.
              </p>
              <p style="color: #999; font-size: 12px; text-align: center; margin: 10px 0 0 0;">
                © 2026 English 6 Learning Platform
              </p>
            </div>
          </div>
        </div>
      `,
      text: `Mã OTP của bạn là: ${otp}. Mã này có hiệu lực trong ${
        process.env.OTP_EXPIRY_MINUTES || "5"
      } phút.`,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`✅ OTP email sent successfully to ${email}`);
    } catch (error) {
      console.error("❌ Failed to send OTP email:", error);
      throw new Error("Failed to send OTP email");
    }
  }

  /**
   * Verify email configuration
   */
  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      console.log("✅ Email service is ready to send messages");
      return true;
    } catch (error) {
      console.error("❌ Email service connection failed:", error);
      return false;
    }
  }
}
