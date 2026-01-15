import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors.js';

/**
 * Check if user has required role
 */
export const requireRole = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const hasRole = roles.some((role) => req.user!.roles.includes(role));

    if (!hasRole) {
      throw new AppError(
        `Access denied. Required roles: ${roles.join(', ')}`,
        403
      );
    }

    next();
  };
};

/**
 * Check if user has required claim/permission
 */
export const requireClaim = (...claims: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const hasClaim = claims.some((claim) => req.user!.claims.includes(claim));

    if (!hasClaim) {
      throw new AppError(
        `Access denied. Required permissions: ${claims.join(', ')}`,
        403
      );
    }

    next();
  };
};

/**
 * Check if user has ALL required claims
 */
export const requireAllClaims = (...claims: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const hasAllClaims = claims.every((claim) =>
      req.user!.claims.includes(claim)
    );

    if (!hasAllClaims) {
      throw new AppError(
        `Access denied. Required permissions: ${claims.join(', ')}`,
        403
      );
    }

    next();
  };
};

/**
 * Check if user is accessing their own resource
 */
export const requireOwnership = (userIdParam: string = 'userId') => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const resourceUserId = req.params[userIdParam];

    if (req.user.userId !== resourceUserId) {
      // Allow if user is admin
      if (req.user.roles.includes('ADMIN')) {
        return next();
      }

      throw new AppError('Access denied. You can only access your own resources', 403);
    }

    next();
  };
};
