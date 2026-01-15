import { Router } from "express";
import { ListeningController } from "../controllers/listening.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireClaim } from "../middleware/authorization.middleware.js";

const router = Router();
const listeningController = new ListeningController();

/**
 * @route   GET /api/listening
 * @desc    Get all listening content
 * @access  Public
 */
router.get("/", listeningController.getAllListeningContent);

/**
 * @route   GET /api/listening/:listeningId
 * @desc    Get listening content by ID
 * @access  Public
 */
router.get("/:listeningId", listeningController.getListeningContentById);

/**
 * @route   GET /api/listening/lesson/:lessonId
 * @desc    Get listening content by lesson ID
 * @access  Public
 */
router.get(
  "/lesson/:lessonId",
  listeningController.getListeningContentByLessonId
);

/**
 * @route   POST /api/listening
 * @desc    Create new listening content
 * @access  Private (Admin/Teacher)
 */
router.post(
  "/",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  listeningController.createListeningContent
);

/**
 * @route   PUT /api/listening/:listeningId
 * @desc    Update listening content
 * @access  Private (Admin/Teacher)
 */
router.put(
  "/:listeningId",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  listeningController.updateListeningContent
);

/**
 * @route   DELETE /api/listening/:listeningId
 * @desc    Delete listening content
 * @access  Private (Admin/Teacher)
 */
router.delete(
  "/:listeningId",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  listeningController.deleteListeningContent
);

export default router;
