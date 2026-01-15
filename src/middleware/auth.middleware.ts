import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/errors.js";
import type { UserPayload } from "../types/index.js";
import { prisma } from "../config/database.js";

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: UserPayload;
    }
  }
}

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("No token provided", 401);
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
      email: string;
    };

    // Get user with roles and claims
    const user = await prisma.user.findUnique({
      where: { userId: decoded.userId },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                roleClaims: {
                  include: {
                    claim: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new AppError("User not found", 401);
    }

    // Extract roles and claims
    const roles = user.userRoles.map((ur: any) => ur.role.name);
    const claims = user.userRoles.flatMap((ur: any) =>
      ur.role.roleClaims.map((rc: any) => rc.claim.code)
    );

    // Attach user to request
    req.user = {
      userId: user.userId,
      email: user.email,
      roles: [...new Set(roles)] as string[], // Remove duplicates
      claims: [...new Set(claims)] as string[], // Remove duplicates
    };

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError("Invalid token", 401));
    } else if (error instanceof jwt.TokenExpiredError) {
      next(new AppError("Token expired", 401));
    } else {
      next(error);
    }
  }
};

// Optional authentication (doesn't throw error if no token)
export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next();
    }

    await authenticate(req, res, next);
  } catch (error) {
    next();
  }
};
