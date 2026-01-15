import { Router } from "express";
import { AchievementController } from "../controllers/achievement.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireClaim } from "../middleware/authorization.middleware.js";

const router = Router();
const achievementController = new AchievementController();

/**
 * @route   GET /api/achievements
 * @desc    Get all achievements
 * @access  Public
 */
router.get("/", achievementController.getAllAchievements);

/**
 * @route   GET /api/achievements/:achievementId
 * @desc    Get achievement by ID
 * @access  Public
 */
router.get("/:achievementId", achievementController.getAchievementById);

/**
 * @route   POST /api/achievements
 * @desc    Create a new achievement
 * @access  Private (Admin/Teacher)
 */
router.post(
  "/",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  achievementController.createAchievement
);

/**
 * @route   PUT /api/achievements/:achievementId
 * @desc    Update achievement
 * @access  Private (Admin/Teacher)
 */
router.put(
  "/:achievementId",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  achievementController.updateAchievement
);

/**
 * @route   DELETE /api/achievements/:achievementId
 * @desc    Delete achievement
 * @access  Private (Admin/Teacher)
 */
router.delete(
  "/:achievementId",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  achievementController.deleteAchievement
);

/**
 * @route   GET /api/achievements/:achievementId/users
 * @desc    Get users who have this achievement
 * @access  Public
 */
router.get(
  "/:achievementId/users",
  achievementController.getUsersWithAchievement
);

/**
 * @route   GET /api/achievements/users/:userId
 * @desc    Get user's achievements
 * @access  Private
 */
router.get(
  "/users/:userId",
  authenticate,
  achievementController.getUserAchievements
);

/**
 * @route   POST /api/achievements/:achievementId/users/:userId
 * @desc    Award achievement to user
 * @access  Private (Admin/Teacher)
 */
router.post(
  "/:achievementId/users/:userId",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  achievementController.awardAchievement
);

/**
 * @route   DELETE /api/achievements/:achievementId/users/:userId
 * @desc    Remove achievement from user
 * @access  Private (Admin/Teacher)
 */
router.delete(
  "/:achievementId/users/:userId",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  achievementController.removeAchievement
);

export default router;
