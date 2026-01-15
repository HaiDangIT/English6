import type { Request, Response, NextFunction } from "express";
import { asyncHandler } from "../utils/errorHandler.js";
import type { ApiResponse } from "../types/index.js";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create uploads directory if not exists
const uploadsDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Subdirectories for different file types
const audioDir = path.join(uploadsDir, "audio");
const imageDir = path.join(uploadsDir, "images");

if (!fs.existsSync(audioDir)) {
  fs.mkdirSync(audioDir, { recursive: true });
}
if (!fs.existsSync(imageDir)) {
  fs.mkdirSync(imageDir, { recursive: true });
}

export class UploadController {
  /**
   * Upload a single file (audio or image)
   */
  uploadFile = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      if (!req.file) {
        const response: ApiResponse = {
          success: false,
          message: "No file uploaded",
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Generate public URL for the file
      const baseUrl = `${req.protocol}://${req.get("host")}`;
      const fileUrl = `${baseUrl}/uploads/${req.file.filename}`;

      const response: ApiResponse = {
        success: true,
        data: {
          filename: req.file.filename,
          originalName: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
          url: fileUrl,
        },
        message: "File uploaded successfully",
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    }
  );

  /**
   * Upload audio file
   */
  uploadAudio = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      if (!req.file) {
        const response: ApiResponse = {
          success: false,
          message: "No audio file uploaded",
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const baseUrl = `${req.protocol}://${req.get("host")}`;
      const fileUrl = `${baseUrl}/uploads/audio/${req.file.filename}`;

      const response: ApiResponse = {
        success: true,
        data: {
          filename: req.file.filename,
          originalName: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
          url: fileUrl,
        },
        message: "Audio file uploaded successfully",
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    }
  );

  /**
   * Upload image file
   */
  uploadImage = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      if (!req.file) {
        const response: ApiResponse = {
          success: false,
          message: "No image file uploaded",
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const baseUrl = `${req.protocol}://${req.get("host")}`;
      const fileUrl = `${baseUrl}/uploads/images/${req.file.filename}`;

      const response: ApiResponse = {
        success: true,
        data: {
          filename: req.file.filename,
          originalName: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
          url: fileUrl,
        },
        message: "Image file uploaded successfully",
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    }
  );

  /**
   * Delete a file
   */
  deleteFile = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const filename = req.params.filename as string;
      const type = req.query.type as string | undefined; // 'audio' or 'image'

      let filePath: string;
      if (type === "audio") {
        filePath = path.join(audioDir, filename);
      } else if (type === "image") {
        filePath = path.join(imageDir, filename);
      } else {
        filePath = path.join(uploadsDir, filename);
      }

      if (!fs.existsSync(filePath)) {
        const response: ApiResponse = {
          success: false,
          message: "File not found",
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      fs.unlinkSync(filePath);

      const response: ApiResponse = {
        success: true,
        message: "File deleted successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );
}
