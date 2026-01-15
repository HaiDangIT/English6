import { Router } from "express";
import { ReadingController } from "../controllers/reading.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireClaim } from "../middleware/authorization.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import {
  createReadingSchema,
  updateReadingSchema,
  getReadingsSchema,
  getReadingByIdSchema,
  getReadingsByLessonSchema,
  getReadingsByDifficultySchema,
  getReadingsByTopicSchema,
  deleteReadingSchema,
  deleteReadingsSchema,
  searchReadingsSchema,
} from "../validators/reading.validator.js";

const router = Router();
const readingController = new ReadingController();

// Public routes (nếu cần)
// router.get('/public', readingController.getReadings);

// Protected routes - Tất cả routes đều yêu cầu authentication
router.use(authenticate);

/**
 * @route   POST /api/readings
 * @desc    Tạo bài đọc mới
 * @access  Private (TEACHER, ADMIN)
 */
router.post(
  "/",
  requireClaim("MANAGE_CONTENT"),
  validate(createReadingSchema),
  readingController.createReading
);

/**
 * @route   GET /api/readings
 * @desc    Lấy danh sách bài đọc
 * @access  Private (Tất cả user đã đăng nhập)
 */
router.get("/", validate(getReadingsSchema), readingController.getReadings);

/**
 * @route   GET /api/readings/search
 * @desc    Tìm kiếm bài đọc
 * @access  Private (Tất cả user đã đăng nhập)
 */
router.get(
  "/search",
  validate(searchReadingsSchema),
  readingController.searchReadings
);

/**
 * @route   GET /api/readings/statistics
 * @desc    Lấy thống kê bài đọc
 * @access  Private (ADMIN)
 */
router.get(
  "/statistics",
  requireClaim("MANAGE_CONTENT"),
  readingController.getStatistics
);

/**
 * @route   GET /api/readings/lesson/:lessonId
 * @desc    Lấy bài đọc theo lesson
 * @access  Private (Tất cả user đã đăng nhập)
 */
router.get(
  "/lesson/:lessonId",
  validate(getReadingsByLessonSchema),
  readingController.getReadingsByLesson
);

/**
 * @route   GET /api/readings/difficulty/:difficulty
 * @desc    Lấy bài đọc theo độ khó
 * @access  Private (Tất cả user đã đăng nhập)
 */
router.get(
  "/difficulty/:difficulty",
  validate(getReadingsByDifficultySchema),
  readingController.getReadingsByDifficulty
);

/**
 * @route   GET /api/readings/topic/:topic
 * @desc    Lấy bài đọc theo chủ đề
 * @access  Private (Tất cả user đã đăng nhập)
 */
router.get(
  "/topic/:topic",
  validate(getReadingsByTopicSchema),
  readingController.getReadingsByTopic
);

/**
 * @route   GET /api/readings/:readingId
 * @desc    Lấy bài đọc theo ID
 * @access  Private (Tất cả user đã đăng nhập)
 */
router.get(
  "/:readingId",
  validate(getReadingByIdSchema),
  readingController.getReadingById
);

/**
 * @route   PUT /api/readings/:readingId
 * @desc    Cập nhật bài đọc
 * @access  Private (TEACHER, ADMIN)
 */
router.put(
  "/:readingId",
  requireClaim("MANAGE_CONTENT"),
  validate(updateReadingSchema),
  readingController.updateReading
);

/**
 * @route   DELETE /api/readings/:readingId
 * @desc    Xóa bài đọc
 * @access  Private (TEACHER, ADMIN)
 */
router.delete(
  "/:readingId",
  requireClaim("MANAGE_CONTENT"),
  validate(deleteReadingSchema),
  readingController.deleteReading
);

/**
 * @route   POST /api/readings/batch/delete
 * @desc    Xóa nhiều bài đọc
 * @access  Private (TEACHER, ADMIN)
 */
router.post(
  "/batch/delete",
  requireClaim("MANAGE_CONTENT"),
  validate(deleteReadingsSchema),
  readingController.deleteReadings
);

export default router;
