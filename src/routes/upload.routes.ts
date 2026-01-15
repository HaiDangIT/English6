import { Router } from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from "uuid";
import { UploadController } from "../controllers/upload.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireClaim } from "../middleware/authorization.middleware.js";

const router = Router();
const uploadController = new UploadController();

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Base uploads directory
const uploadsDir = path.join(__dirname, "../../uploads");

// Configure multer storage for audio files
const audioStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(uploadsDir, "audio"));
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

// Configure multer storage for image files
const imageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(uploadsDir, "images"));
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

// File filter for audio
const audioFilter = (
  req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowedMimes = [
    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/ogg",
    "audio/webm",
    "audio/aac",
    "audio/m4a",
    "audio/x-m4a",
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Invalid audio file type. Allowed: mp3, wav, ogg, webm, aac, m4a"
      )
    );
  }
};

// File filter for images
const imageFilter = (
  req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowedMimes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "image/webp",
    "image/svg+xml",
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Invalid image file type. Allowed: jpeg, jpg, png, gif, webp, svg"
      )
    );
  }
};

// Multer instances
const uploadAudio = multer({
  storage: audioStorage,
  fileFilter: audioFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max
  },
});

const uploadImage = multer({
  storage: imageStorage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
});

/**
 * @route   POST /api/upload/audio
 * @desc    Upload audio file
 * @access  Private (Admin/Teacher)
 */
router.post(
  "/audio",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  uploadAudio.single("file"),
  uploadController.uploadAudio
);

/**
 * @route   POST /api/upload/image
 * @desc    Upload image file
 * @access  Private (Admin/Teacher)
 */
router.post(
  "/image",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  uploadImage.single("file"),
  uploadController.uploadImage
);

/**
 * @route   DELETE /api/upload/:filename
 * @desc    Delete uploaded file
 * @access  Private (Admin/Teacher)
 */
router.delete(
  "/:filename",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  uploadController.deleteFile
);

export default router;
