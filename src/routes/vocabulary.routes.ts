import { Router } from "express";
import { VocabularyController } from "../controllers/vocabulary.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireClaim } from "../middleware/authorization.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import {
  createVocabularySchema,
  updateVocabularySchema,
  getVocabulariesSchema,
  getVocabularyByIdSchema,
  getVocabulariesByLessonSchema,
  getVocabulariesByLevelSchema,
  deleteVocabularySchema,
  deleteVocabulariesSchema,
  searchVocabulariesSchema,
} from "../validators/vocabulary.validator.js";

const router = Router();
const vocabularyController = new VocabularyController();

// Public routes (nếu cần)
// router.get('/public', vocabularyController.getVocabularies);

// Protected routes - Tất cả routes đều yêu cầu authentication
router.use(authenticate);

/**
 * @route   POST /api/vocabularies
 * @desc    Tạo từ vựng mới
 * @access  Private (TEACHER, ADMIN)
 */
router.post(
  "/",
  requireClaim("MANAGE_CONTENT"),
  validate(createVocabularySchema),
  vocabularyController.createVocabulary
);

/**
 * @route   GET /api/vocabularies
 * @desc    Lấy danh sách từ vựng
 * @access  Private (Tất cả user đã đăng nhập)
 */
router.get(
  "/",
  validate(getVocabulariesSchema),
  vocabularyController.getVocabularies
);

/**
 * @route   GET /api/vocabularies/search
 * @desc    Tìm kiếm từ vựng
 * @access  Private (Tất cả user đã đăng nhập)
 */
router.get(
  "/search",
  validate(searchVocabulariesSchema),
  vocabularyController.searchVocabularies
);

/**
 * @route   GET /api/vocabularies/statistics
 * @desc    Lấy thống kê từ vựng
 * @access  Private (ADMIN)
 */
router.get(
  "/statistics",
  requireClaim("MANAGE_CONTENT"),
  vocabularyController.getStatistics
);

/**
 * @route   GET /api/vocabularies/lesson/:lessonId
 * @desc    Lấy từ vựng theo lesson
 * @access  Private (Tất cả user đã đăng nhập)
 */
router.get(
  "/lesson/:lessonId",
  validate(getVocabulariesByLessonSchema),
  vocabularyController.getVocabulariesByLesson
);

/**
 * @route   GET /api/vocabularies/level/:level
 * @desc    Lấy từ vựng theo level
 * @access  Private (Tất cả user đã đăng nhập)
 */
router.get(
  "/level/:level",
  validate(getVocabulariesByLevelSchema),
  vocabularyController.getVocabulariesByLevel
);

/**
 * @route   GET /api/vocabularies/:vocabularyId
 * @desc    Lấy từ vựng theo ID
 * @access  Private (Tất cả user đã đăng nhập)
 */
router.get(
  "/:vocabularyId",
  validate(getVocabularyByIdSchema),
  vocabularyController.getVocabularyById
);

/**
 * @route   PUT /api/vocabularies/:vocabularyId
 * @desc    Cập nhật từ vựng
 * @access  Private (TEACHER, ADMIN)
 */
router.put(
  "/:vocabularyId",
  requireClaim("MANAGE_CONTENT"),
  validate(updateVocabularySchema),
  vocabularyController.updateVocabulary
);

/**
 * @route   DELETE /api/vocabularies/:vocabularyId
 * @desc    Xóa từ vựng
 * @access  Private (TEACHER, ADMIN)
 */
router.delete(
  "/:vocabularyId",
  requireClaim("MANAGE_CONTENT"),
  validate(deleteVocabularySchema),
  vocabularyController.deleteVocabulary
);

/**
 * @route   POST /api/vocabularies/batch/delete
 * @desc    Xóa nhiều từ vựng
 * @access  Private (TEACHER, ADMIN)
 */
router.post(
  "/batch/delete",
  requireClaim("MANAGE_CONTENT"),
  validate(deleteVocabulariesSchema),
  vocabularyController.deleteVocabularies
);

export default router;
