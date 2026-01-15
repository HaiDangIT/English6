import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import type { StringValue } from "ms";
import { UserRepository } from "../repositories/user.repository.js";
import {
  ConflictError,
  UnauthorizedError,
  NotFoundError,
  AuthenticationError,
} from "../utils/errors.js";
import type { LoginRequest, RegisterRequest } from "../types/index.js";
import { prisma } from "../config/database.js";

export class AuthService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async register(data: RegisterRequest) {
    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictError("Email already registered");
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 10);

    // Create user
    const user = await this.userRepository.create({
      email: data.email,
      passwordHash,
      fullName: data.fullName,
    });

    // Assign default STUDENT role
    const studentRole = await prisma.role.findUnique({
      where: { name: "STUDENT" },
    });

    if (studentRole) {
      await this.userRepository.assignRole(user.userId, studentRole.roleId);
    }

    // Generate token
    const token = this.generateToken(user.userId, user.email);

    return {
      user: {
        userId: user.userId,
        email: user.email,
        fullName: user.fullName,
      },
      token,
    };
  }

  async login(data: LoginRequest) {
    // Find user
    const user = await this.userRepository.findByEmail(data.email);
    if (!user) {
      throw new AuthenticationError("Invalid email or password");
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
      data.password,
      user.passwordHash
    );
    if (!isPasswordValid) {
      throw new AuthenticationError("Invalid email or password");
    }

    // Generate token
    const token = this.generateToken(user.userId, user.email);

    // Extract roles and claims
    const roles = user.userRoles.map((ur: any) => ur.role.name);
    const claims = user.userRoles.flatMap((ur: any) =>
      ur.role.roleClaims.map((rc: any) => rc.claim.code)
    );

    return {
      user: {
        userId: user.userId,
        email: user.email,
        fullName: user.fullName,
        roles: [...new Set(roles)],
        claims: [...new Set(claims)],
      },
      token,
    };
  }

  async getProfile(userId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("User", userId);
    }

    const roles = user.userRoles.map((ur: any) => ur.role.name);
    const claims = user.userRoles.flatMap((ur: any) =>
      ur.role.roleClaims.map((rc: any) => rc.claim.code)
    );

    return {
      userId: user.userId,
      email: user.email,
      fullName: user.fullName,
      roles: [...new Set(roles)],
      claims: [...new Set(claims)],
      createdAt: user.createdAt,
    };
  }

  async updateProfile(
    userId: string,
    data: { fullName?: string; email?: string }
  ) {
    // Check if email is being changed and if it's already taken
    if (data.email) {
      const existingUser = await this.userRepository.findByEmail(data.email);
      if (existingUser && existingUser.userId !== userId) {
        throw new ConflictError("Email already in use");
      }
    }

    const updatedUser = await this.userRepository.update(userId, data);

    return {
      userId: updatedUser.userId,
      email: updatedUser.email,
      fullName: updatedUser.fullName,
    };
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("User", userId);
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.passwordHash
    );
    if (!isPasswordValid) {
      throw new UnauthorizedError("Current password is incorrect");
    }

    // Hash new password
    const passwordHash = await bcrypt.hash(newPassword, 10);

    // Update password
    await this.userRepository.update(userId, { passwordHash });

    return { message: "Password changed successfully" };
  }

  private generateToken(userId: string, email: string): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET is not defined in environment variables");
    }

    const expiresIn: StringValue = (process.env.JWT_EXPIRES_IN ||
      "7d") as StringValue;

    const options: SignOptions = {
      expiresIn,
    };

    return jwt.sign({ userId, email }, secret, options);
  }

  // ============================================
  // ADMIN FUNCTIONS
  // ============================================

  async getAllUsers() {
    return this.userRepository.findAll();
  }

  async getUserById(userId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("User", userId);
    }
    return user;
  }

  async getUserByEmail(email: string) {
    return this.userRepository.findByEmail(email);
  }

  async deleteUser(userId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("User", userId);
    }

    await this.userRepository.delete(userId);
    return { message: "User deleted successfully" };
  }

  async updateUserByAdmin(userId: string, data: any) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("User", userId);
    }

    // Check if email is being changed and if it's already taken
    if (data.email) {
      const existingUser = await this.userRepository.findByEmail(data.email);
      if (existingUser && existingUser.userId !== userId) {
        throw new ConflictError("Email already in use");
      }
    }

    const updatedUser = await this.userRepository.update(userId, data);
    return updatedUser;
  }
}
