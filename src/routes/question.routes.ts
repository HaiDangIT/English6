import { Router } from "express";
import { QuestionController } from "../controllers/question.controller.js";
import { authenticate, optionalAuth } from "../middleware/auth.middleware.js";
import { requireClaim } from "../middleware/authorization.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import {
  getQuestionsSchema,
  getQuestionByIdSchema,
  submitAnswerSchema,
  createQuestionSchema,
  updateQuestionSchema,
  deleteQuestionSchema,
  getQuestionsByTypeSchema,
  getQuestionsByDifficultySchema,
} from "../validators/question.validator.js";

const router = Router();
const questionController = new QuestionController();

/**
 * @route   GET /api/questions
 * @desc    Get all questions
 * @access  Public
 */
router.get("/", questionController.getAllQuestions);

/**
 * @route   POST /api/questions
 * @desc    Create a new question
 * @access  Private - requires EDIT_QUESTION claim
 */
router.post(
  "/",
  authenticate,
  requireClaim("EDIT_QUESTION"),
  validate(createQuestionSchema),
  questionController.createQuestion
);

/**
 * @route   GET /api/questions/type/:questionType
 * @desc    Get questions by type
 * @access  Public
 */
router.get(
  "/type/:questionType",
  validate(getQuestionsByTypeSchema),
  questionController.getQuestionsByType
);

/**
 * @route   GET /api/questions/difficulty/:difficulty
 * @desc    Get questions by difficulty
 * @access  Public
 */
router.get(
  "/difficulty/:difficulty",
  validate(getQuestionsByDifficultySchema),
  questionController.getQuestionsByDifficulty
);

/**
 * @route   GET /api/questions/lesson/:lessonId
 * @desc    Get questions by lesson
 * @access  Public (with optional auth for user progress)
 */
router.get(
  "/lesson/:lessonId",
  optionalAuth,
  validate(getQuestionsSchema),
  questionController.getQuestionsByLesson
);

/**
 * @route   GET /api/questions/:questionId
 * @desc    Get question by ID
 * @access  Public
 */
router.get(
  "/:questionId",
  validate(getQuestionByIdSchema),
  questionController.getQuestionById
);

/**
 * @route   PUT /api/questions/:questionId
 * @desc    Update question
 * @access  Private - requires EDIT_QUESTION claim
 */
router.put(
  "/:questionId",
  authenticate,
  requireClaim("EDIT_QUESTION"),
  validate(updateQuestionSchema),
  questionController.updateQuestion
);

/**
 * @route   DELETE /api/questions/:questionId
 * @desc    Delete question
 * @access  Private - requires EDIT_QUESTION claim
 */
router.delete(
  "/:questionId",
  authenticate,
  requireClaim("EDIT_QUESTION"),
  validate(deleteQuestionSchema),
  questionController.deleteQuestion
);

/**
 * @route   POST /api/questions/submit
 * @desc    Submit answer to a question
 * @access  Private - requires DO_LESSON claim
 */
router.post(
  "/submit",
  authenticate,
  requireClaim("DO_LESSON"),
  validate(submitAnswerSchema),
  questionController.submitAnswer
);

/**
 * @route   GET /api/questions/:questionId/result
 * @desc    Get user's result for a question
 * @access  Private - requires VIEW_PROGRESS claim
 */
router.get(
  "/:questionId/result",
  authenticate,
  requireClaim("VIEW_PROGRESS"),
  validate(getQuestionByIdSchema),
  questionController.getUserQuestionResult
);

export default router;
