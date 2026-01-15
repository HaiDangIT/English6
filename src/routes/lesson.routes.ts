import { Router } from "express";
import { LessonController } from "../controllers/lesson.controller.js";
import { authenticate, optionalAuth } from "../middleware/auth.middleware.js";
import { requireClaim } from "../middleware/authorization.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import {
  getLessonSchema,
  getLessonsByUnitSchema,
  updateProgressSchema,
  createLessonSchema,
  updateLessonSchema,
  deleteLessonSchema,
} from "../validators/lesson.validator.js";

const router = Router();
const lessonController = new LessonController();

/**
 * @route   GET /api/lessons
 * @desc    Get all lessons
 * @access  Public
 */
router.get("/", lessonController.getAllLessons);

/**
 * @route   POST /api/lessons
 * @desc    Create a new lesson
 * @access  Private - requires EDIT_LESSON claim
 */
router.post(
  "/",
  authenticate,
  requireClaim("EDIT_LESSON"),
  validate(createLessonSchema),
  lessonController.createLesson
);

/**
 * @route   GET /api/lessons/unit/:unitId
 * @desc    Get lessons by unit
 * @access  Public (with optional auth for progress)
 */
router.get(
  "/unit/:unitId",
  optionalAuth,
  validate(getLessonsByUnitSchema),
  lessonController.getLessonsByUnit
);

/**
 * @route   GET /api/lessons/:lessonId
 * @desc    Get lesson by ID
 * @access  Public (with optional auth for progress)
 */
router.get(
  "/:lessonId",
  optionalAuth,
  validate(getLessonSchema),
  lessonController.getLessonById
);

/**
 * @route   PUT /api/lessons/:lessonId
 * @desc    Update lesson
 * @access  Private - requires EDIT_LESSON claim
 */
router.put(
  "/:lessonId",
  authenticate,
  requireClaim("EDIT_LESSON"),
  validate(updateLessonSchema),
  lessonController.updateLesson
);

/**
 * @route   DELETE /api/lessons/:lessonId
 * @desc    Delete lesson
 * @access  Private - requires EDIT_LESSON claim
 */
router.delete(
  "/:lessonId",
  authenticate,
  requireClaim("EDIT_LESSON"),
  validate(deleteLessonSchema),
  lessonController.deleteLesson
);

/**
 * @route   GET /api/lessons/:lessonId/listening
 * @desc    Get listening content for a lesson
 * @access  Private - requires DO_LISTENING claim
 */
router.get(
  "/:lessonId/listening",
  authenticate,
  requireClaim("DO_LISTENING"),
  validate(getLessonSchema),
  lessonController.getListeningContent
);

/**
 * @route   GET /api/lessons/:lessonId/reading
 * @desc    Get reading content for a lesson
 * @access  Private - requires DO_READING claim
 */
router.get(
  "/:lessonId/reading",
  authenticate,
  requireClaim("DO_READING"),
  validate(getLessonSchema),
  lessonController.getReadingContent
);

/**
 * @route   GET /api/lessons/:lessonId/grammar
 * @desc    Get grammar content for a lesson
 * @access  Private - requires DO_GRAMMAR claim
 */
router.get(
  "/:lessonId/grammar",
  authenticate,
  requireClaim("DO_GRAMMAR"),
  validate(getLessonSchema),
  lessonController.getGrammarContent
);

/**
 * @route   GET /api/lessons/:lessonId/speaking
 * @desc    Get speaking content for a lesson
 * @access  Private - requires DO_SPEAKING claim
 */
router.get(
  "/:lessonId/speaking",
  authenticate,
  requireClaim("DO_SPEAKING"),
  validate(getLessonSchema),
  lessonController.getSpeakingContent
);

/**
 * @route   GET /api/lessons/:lessonId/writing
 * @desc    Get writing content for a lesson
 * @access  Private - requires DO_WRITING claim
 */
router.get(
  "/:lessonId/writing",
  authenticate,
  requireClaim("DO_WRITING"),
  validate(getLessonSchema),
  lessonController.getWritingContent
);

/**
 * @route   GET /api/lessons/:lessonId/vocabulary
 * @desc    Get vocabulary content for a lesson
 * @access  Private - requires DO_VOCABULARY claim
 */
router.get(
  "/:lessonId/vocabulary",
  authenticate,
  requireClaim("DO_VOCABULARY"),
  validate(getLessonSchema),
  lessonController.getVocabularyContent
);

/**
 * @route   PUT /api/lessons/:lessonId/progress
 * @desc    Update lesson progress
 * @access  Private - requires DO_LESSON claim
 */
router.put(
  "/:lessonId/progress",
  authenticate,
  requireClaim("DO_LESSON"),
  validate(updateProgressSchema),
  lessonController.updateProgress
);

export default router;
