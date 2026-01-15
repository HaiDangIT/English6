import { type Request, type Response, type NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from './errors.js';

/**
 * Error Response Interface
 */
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
    stack?: string | undefined;
  };
  timestamp: string;
  path: string;
  method: string;
}

/**
 * Log error to console (in production, send to logging service)
 */
const logError = (err: Error, req: Request) => {
  const timestamp = new Date().toISOString();
  console.error('\n' + '='.repeat(80));
  console.error(`[${timestamp}] ERROR`);
  console.error('='.repeat(80));
  console.error(`Path: ${req.method} ${req.path}`);
  console.error(`Message: ${err.message}`);
  if (process.env.NODE_ENV === 'development') {
    console.error(`Stack: ${err.stack}`);
  }
  console.error('='.repeat(80) + '\n');
};

/**
 * Handle Prisma Errors
 */
const handlePrismaError = (error: any): { code: string; message: string; statusCode: number; details?: any } => {
  let message = 'Database operation failed';
  let code = 'DATABASE_ERROR';
  let statusCode = 500;
  let details: any = undefined;

  // Prisma error codes
  if (error.code) {
    switch (error.code) {
      case 'P2002':
        // Unique constraint violation
        const field = error.meta?.target?.join(', ') || 'field';
        message = `${field} already exists`;
        code = 'DUPLICATE_ENTRY';
        statusCode = 409;
        details = process.env.NODE_ENV === 'development' ? error.meta : undefined;
        break;

      case 'P2025':
        // Record not found
        message = 'Record not found';
        code = 'NOT_FOUND';
        statusCode = 404;
        break;

      case 'P2003':
        // Foreign key constraint failed
        message = 'Related record not found';
        code = 'FOREIGN_KEY_ERROR';
        statusCode = 400;
        break;

      case 'P2014':
        // Invalid ID
        message = 'Invalid ID provided';
        code = 'INVALID_ID';
        statusCode = 400;
        break;

      default:
        message = 'Database operation failed';
        code = 'DATABASE_ERROR';
        statusCode = 500;
        details = process.env.NODE_ENV === 'development' ? error.meta : undefined;
    }
  }

  return { code, message, statusCode, details };
};

/**
 * Handle Zod Validation Errors
 */
const handleZodError = (error: ZodError): { code: string; message: string; details: any } => {
  const errors = error.errors.map((err) => ({
    field: err.path.join('.'),
    message: err.message,
  }));

  return {
    code: 'VALIDATION_ERROR',
    message: 'Validation failed',
    details: errors,
  };
};

/**
 * Handle JWT Errors
 */
const handleJWTError = (error: Error): { code: string; message: string } => {
  let message = 'Authentication failed';
  let code = 'TOKEN_ERROR';

  if (error.name === 'TokenExpiredError') {
    message = 'Token has expired';
    code = 'TOKEN_EXPIRED';
  } else if (error.name === 'JsonWebTokenError') {
    message = 'Invalid token';
    code = 'INVALID_TOKEN';
  }

  return { code, message };
};

/**
 * Main Error Handler Middleware
 */
export const errorHandler = (
  err: Error | AppError | any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Log error
  logError(err, req);

  let errorResponse: ErrorResponse;

  // Handle AppError (custom errors)
  if (err instanceof AppError) {
    const stack = process.env.NODE_ENV === 'development' ? err.stack : undefined;
    
    errorResponse = {
      success: false,
      error: {
        code: err.code || 'APP_ERROR',
        message: err.message,
        details: err.details,
        ...(stack && { stack }),
      },
      timestamp: new Date().toISOString(),
      path: req.path,
      method: req.method,
    };

    return res.status(err.statusCode).json(errorResponse);
  }

  // Handle Prisma errors (check by error name)
  if (err.name === 'PrismaClientKnownRequestError' || err.code?.startsWith('P')) {
    const prismaError = handlePrismaError(err);
    
    errorResponse = {
      success: false,
      error: {
        code: prismaError.code,
        message: prismaError.message,
        details: prismaError.details,
      },
      timestamp: new Date().toISOString(),
      path: req.path,
      method: req.method,
    };

    return res.status(prismaError.statusCode).json(errorResponse);
  }

  // Handle Prisma validation errors
  if (err.name === 'PrismaClientValidationError') {
    const details = process.env.NODE_ENV === 'development' ? err.message : undefined;
    
    errorResponse = {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid data provided',
        details,
      },
      timestamp: new Date().toISOString(),
      path: req.path,
      method: req.method,
    };

    return res.status(400).json(errorResponse);
  }

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    const zodError = handleZodError(err);
    
    errorResponse = {
      success: false,
      error: {
        code: zodError.code,
        message: zodError.message,
        details: zodError.details,
      },
      timestamp: new Date().toISOString(),
      path: req.path,
      method: req.method,
    };

    return res.status(422).json(errorResponse);
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    const jwtError = handleJWTError(err);
    
    errorResponse = {
      success: false,
      error: {
        code: jwtError.code,
        message: jwtError.message,
      },
      timestamp: new Date().toISOString(),
      path: req.path,
      method: req.method,
    };

    return res.status(401).json(errorResponse);
  }

  // Handle SyntaxError (invalid JSON)
  if (err instanceof SyntaxError && 'body' in err) {
    errorResponse = {
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Invalid JSON in request body',
      },
      timestamp: new Date().toISOString(),
      path: req.path,
      method: req.method,
    };

    return res.status(400).json(errorResponse);
  }

  // Default error (500)
  const stack = process.env.NODE_ENV === 'development' ? err.stack : undefined;
  const message = process.env.NODE_ENV === 'production' 
    ? 'An unexpected error occurred' 
    : err.message;

  errorResponse = {
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message,
      ...(stack && { stack }),
    },
    timestamp: new Date().toISOString(),
    path: req.path,
    method: req.method,
  };

  return res.status(500).json(errorResponse);
};

/**
 * Async Handler Wrapper
 * Wraps async route handlers to catch errors and pass to error middleware
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * 404 Not Found Handler
 */
export const notFoundHandler = (req: Request, res: Response) => {
  const errorResponse: ErrorResponse = {
    success: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
      details: {
        availableRoutes: [
          '/api/auth/*',
          '/api/courses/*',
          '/api/lessons/*',
          '/api/questions/*',
          '/api/progress/*',
        ],
      },
    },
    timestamp: new Date().toISOString(),
    path: req.path,
    method: req.method,
  };

  res.status(404).json(errorResponse);
};
