import { Router } from "express";
import { GamificationController } from "../controllers/gamification.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireClaim } from "../middleware/authorization.middleware.js";

const router = Router();
const gamificationController = new GamificationController();

// ============================================
// USER STATS & XP
// ============================================

/**
 * @route   GET /api/gamification/stats
 * @desc    Get user's gamification stats (XP, level, streak, rank)
 * @access  Private
 */
router.get("/stats", authenticate, gamificationController.getUserStats);

/**
 * @route   POST /api/gamification/xp/lesson
 * @desc    Add XP for completing a lesson
 * @access  Private
 */
router.post("/xp/lesson", authenticate, gamificationController.addXpForLesson);

/**
 * @route   POST /api/gamification/xp/question
 * @desc    Add XP for answering a question
 * @access  Private
 */
router.post(
  "/xp/question",
  authenticate,
  gamificationController.addXpForQuestion
);

// ============================================
// STREAK
// ============================================

/**
 * @route   GET /api/gamification/streak
 * @desc    Get user's current streak
 * @access  Private
 */
router.get("/streak", authenticate, gamificationController.getStreak);

/**
 * @route   POST /api/gamification/streak
 * @desc    Update user's streak (call when user starts studying)
 * @access  Private
 */
router.post("/streak", authenticate, gamificationController.updateStreak);

// ============================================
// WEEKLY ACTIVITY
// ============================================

/**
 * @route   GET /api/gamification/weekly
 * @desc    Get user's weekly activity data
 * @access  Private
 */
router.get("/weekly", authenticate, gamificationController.getWeeklyActivity);

// ============================================
// ACHIEVEMENTS
// ============================================

/**
 * @route   GET /api/gamification/achievements
 * @desc    Get all available achievements
 * @access  Public
 */
router.get("/achievements", gamificationController.getAllAchievements);

/**
 * @route   GET /api/gamification/achievements/me
 * @desc    Get current user's achievements
 * @access  Private
 */
router.get(
  "/achievements/me",
  authenticate,
  gamificationController.getUserAchievements
);

/**
 * @route   POST /api/gamification/achievements/check
 * @desc    Check and award any new achievements
 * @access  Private
 */
router.post(
  "/achievements/check",
  authenticate,
  gamificationController.checkAchievements
);

// ============================================
// LEADERBOARD
// ============================================

/**
 * @route   GET /api/gamification/leaderboard
 * @desc    Get leaderboard (weekly, monthly, or all-time)
 * @access  Public
 * @query   type: 'weekly' | 'monthly' | 'allTime'
 */
router.get("/leaderboard", gamificationController.getLeaderboard);

/**
 * @route   GET /api/gamification/rank
 * @desc    Get current user's rank
 * @access  Private
 */
router.get("/rank", authenticate, gamificationController.getUserRank);

export default router;
