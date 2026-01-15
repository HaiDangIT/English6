import { Router } from "express";
import { ProgressController } from "../controllers/progress.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireClaim } from "../middleware/authorization.middleware.js";

const router = Router();
const progressController = new ProgressController();

/**
 * @route   GET /api/progress/users/me
 * @desc    Get my progress (current logged-in user)
 * @access  Private - requires VIEW_PROGRESS claim
 */
router.get(
  "/users/me",
  authenticate,
  requireClaim("VIEW_PROGRESS"),
  progressController.getAllLessonProgress
);

/**
 * @route   GET /api/progress/overview
 * @desc    Get overall progress statistics
 * @access  Private - requires VIEW_PROGRESS claim
 */
router.get(
  "/overview",
  authenticate,
  requireClaim("VIEW_PROGRESS"),
  progressController.getOverallProgress
);

/**
 * @route   GET /api/progress/statistics
 * @desc    Get detailed learning statistics for the progress screen
 * @access  Private - requires VIEW_PROGRESS claim
 */
router.get(
  "/statistics",
  authenticate,
  requireClaim("VIEW_PROGRESS"),
  progressController.getStatistics
);

/**
 * @route   GET /api/progress/lessons
 * @desc    Get all lesson progress
 * @access  Private - requires VIEW_PROGRESS claim
 */
router.get(
  "/lessons",
  authenticate,
  requireClaim("VIEW_PROGRESS"),
  progressController.getAllLessonProgress
);

/**
 * @route   GET /api/progress/lessons/:lessonId
 * @desc    Get specific lesson progress
 * @access  Private - requires VIEW_PROGRESS claim
 */
router.get(
  "/lessons/:lessonId",
  authenticate,
  requireClaim("VIEW_PROGRESS"),
  progressController.getLessonProgress
);

/**
 * @route   GET /api/progress/questions
 * @desc    Get all question progress
 * @access  Private - requires VIEW_PROGRESS claim
 */
router.get(
  "/questions",
  authenticate,
  requireClaim("VIEW_PROGRESS"),
  progressController.getAllQuestionProgress
);

/**
 * @route   GET /api/progress/questions/:questionId
 * @desc    Get specific question progress
 * @access  Private - requires VIEW_PROGRESS claim
 */
router.get(
  "/questions/:questionId",
  authenticate,
  requireClaim("VIEW_PROGRESS"),
  progressController.getQuestionProgress
);

/**
 * @route   GET /api/progress/unit/:unitId
 * @desc    Get progress by unit
 * @access  Private - requires VIEW_PROGRESS claim
 */
router.get(
  "/unit/:unitId",
  authenticate,
  requireClaim("VIEW_PROGRESS"),
  progressController.getProgressByUnit
);

/**
 * @route   GET /api/progress/book/:bookId
 * @desc    Get progress by book
 * @access  Private - requires VIEW_PROGRESS claim
 */
router.get(
  "/book/:bookId",
  authenticate,
  requireClaim("VIEW_PROGRESS"),
  progressController.getProgressByBook
);

/**
 * @route   POST /api/progress/lessons/:lessonId
 * @desc    Update lesson progress
 * @access  Private - requires VIEW_PROGRESS claim
 */
router.post(
  "/lessons/:lessonId",
  authenticate,
  requireClaim("VIEW_PROGRESS"),
  progressController.updateLessonProgress
);

/**
 * @route   POST /api/progress/questions/:questionId
 * @desc    Update question progress
 * @access  Private - requires VIEW_PROGRESS claim
 */
router.post(
  "/questions/:questionId",
  authenticate,
  requireClaim("VIEW_PROGRESS"),
  progressController.updateQuestionProgress
);

export default router;
