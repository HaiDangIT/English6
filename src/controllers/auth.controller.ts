import type { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/auth.service.js";
import { OtpService } from "../services/otp.service.js";
import { asyncHandler } from "../utils/errorHandler.js";
import type { ApiResponse } from "../types/index.js";

export class AuthController {
  private authService: AuthService;
  private otpService: OtpService;

  constructor() {
    this.authService = new AuthService();
    this.otpService = new OtpService();
  }

  register = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const result = await this.authService.register(req.body);

      const response: ApiResponse = {
        success: true,
        data: result,
        message: "Registration successful",
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    }
  );

  login = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const result = await this.authService.login(req.body);

      const response: ApiResponse = {
        success: true,
        data: result,
        message: "Login successful",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getProfile = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;
      const profile = await this.authService.getProfile(userId);

      const response: ApiResponse = {
        success: true,
        data: profile,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  updateProfile = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;
      const updatedProfile = await this.authService.updateProfile(
        userId,
        req.body
      );

      const response: ApiResponse = {
        success: true,
        data: updatedProfile,
        message: "Profile updated successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  changePassword = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;
      const { currentPassword, newPassword } = req.body;

      const result = await this.authService.changePassword(
        userId,
        currentPassword,
        newPassword
      );

      const response: ApiResponse = {
        success: true,
        data: result,
        message: "Password changed successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  // ============================================
  // OTP AUTHENTICATION ENDPOINTS
  // ============================================

  /**
   * Request OTP - Send OTP code to user's email
   * @route POST /api/auth/request-otp
   */
  requestOTP = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { email } = req.body;

      // Check if user exists
      const user = await this.authService.getUserByEmail(email);
      if (!user) {
        const response: ApiResponse = {
          success: false,
          message: "Email không tồn tại trong hệ thống",
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      // Check rate limiting
      const rateLimitCheck = await this.otpService.canRequestOTP(email);
      if (!rateLimitCheck.allowed) {
        const response: ApiResponse = {
          success: false,
          message: rateLimitCheck.message || "Quá nhiều yêu cầu",
          timestamp: new Date().toISOString(),
        };
        return res.status(429).json(response);
      }

      // Create and send OTP
      await this.otpService.createAndSendOTP(email);

      const response: ApiResponse = {
        success: true,
        message:
          "Mã OTP đã được gửi đến email của bạn. Vui lòng kiểm tra hộp thư.",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  /**
   * Login with OTP - Authenticate user with email, password, and OTP
   * @route POST /api/auth/login-otp
   */
  loginWithOTP = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { email, password, otp } = req.body;

      // Verify OTP first
      const otpValid = await this.otpService.verifyOTP(email, otp);
      if (!otpValid) {
        const response: ApiResponse = {
          success: false,
          message: "Mã OTP không hợp lệ hoặc đã hết hạn",
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      // Perform regular login (email + password verification)
      const result = await this.authService.login({ email, password });

      const response: ApiResponse = {
        success: true,
        data: result,
        message: "Đăng nhập thành công với OTP",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  // ============================================
  // ADMIN ENDPOINTS
  // ============================================

  getAllUsers = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const users = await this.authService.getAllUsers();

      const response: ApiResponse = {
        success: true,
        data: users,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getUserById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.params.userId!;
      const user = await this.authService.getUserById(userId);

      const response: ApiResponse = {
        success: true,
        data: user,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  updateUser = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.params.userId!;
      const updatedUser = await this.authService.updateUserByAdmin(
        userId,
        req.body
      );

      const response: ApiResponse = {
        success: true,
        data: updatedUser,
        message: "User updated successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  deleteUser = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.params.userId!;
      const result = await this.authService.deleteUser(userId);

      const response: ApiResponse = {
        success: true,
        data: result,
        message: "User deleted successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );
}
