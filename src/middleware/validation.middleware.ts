import type { Request, Response, NextFunction } from "express";
import type { AnyZodObject } from "zod";
import { ZodError } from "zod";
import { AppError } from "../utils/errors.js";

export const validate = (schema: AnyZodObject) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.errors.map((err) => ({
          field: err.path.join("."),
          message: err.message,
        }));

        // Log validation errors for debugging
        console.log("❌ Validation Error:");
        console.log("  Endpoint:", req.method, req.originalUrl || req.url);
        console.log("  Body:", JSON.stringify(req.body, null, 2));
        console.log("  Errors:", JSON.stringify(errors, null, 2));

        return res.status(400).json({
          success: false,
          error: "Validation failed",
          details: errors,
          timestamp: new Date().toISOString(),
        });
      }
      next(error);
    }
  };
};
