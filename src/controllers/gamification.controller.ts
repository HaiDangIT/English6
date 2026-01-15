import type { Request, Response, NextFunction } from "express";
import { GamificationService } from "../services/gamification.service.js";
import { asyncHandler } from "../utils/errorHandler.js";
import type { ApiResponse } from "../types/index.js";

export class GamificationController {
  private gamificationService: GamificationService;

  constructor() {
    this.gamificationService = new GamificationService();
  }

  // ============================================
  // USER STATS & XP
  // ============================================

  getUserStats = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;

      const stats = await this.gamificationService.getUserStats(userId);

      const response: ApiResponse = {
        success: true,
        data: stats,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  addXpForLesson = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;
      const { lessonCompleted } = req.body;

      const result = await this.gamificationService.addXpForLesson(
        userId,
        lessonCompleted ?? true
      );

      const response: ApiResponse = {
        success: true,
        data: result,
        message: `Earned ${result.xpEarned} XP!`,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  addXpForQuestion = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;
      const { isCorrect } = req.body;

      const result = await this.gamificationService.addXpForQuestion(
        userId,
        isCorrect
      );

      const response: ApiResponse = {
        success: true,
        data: result,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  // ============================================
  // STREAK
  // ============================================

  getStreak = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;

      const streak = await this.gamificationService.getStreak(userId);

      const response: ApiResponse = {
        success: true,
        data: streak,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  updateStreak = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;

      const streak = await this.gamificationService.updateStreak(userId);

      const response: ApiResponse = {
        success: true,
        data: streak,
        message: `Streak: ${streak.streakCount} days!`,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  // ============================================
  // WEEKLY ACTIVITY
  // ============================================

  getWeeklyActivity = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;

      const weeklyData = await this.gamificationService.getWeeklyActivity(
        userId
      );

      const response: ApiResponse = {
        success: true,
        data: weeklyData,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  // ============================================
  // ACHIEVEMENTS
  // ============================================

  getAllAchievements = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const achievements = await this.gamificationService.getAllAchievements();

      const response: ApiResponse = {
        success: true,
        data: achievements,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getUserAchievements = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;

      const achievements = await this.gamificationService.getUserAchievements(
        userId
      );

      const response: ApiResponse = {
        success: true,
        data: achievements,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  checkAchievements = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;

      const newAchievements = await this.gamificationService.checkAchievements(
        userId
      );

      const response: ApiResponse = {
        success: true,
        data: {
          newAchievements,
          count: newAchievements.length,
        },
        message:
          newAchievements.length > 0
            ? `Unlocked ${newAchievements.length} new achievement(s)!`
            : "No new achievements",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  // ============================================
  // LEADERBOARD
  // ============================================

  getLeaderboard = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const type =
        (req.query.type as "weekly" | "monthly" | "allTime") || "weekly";

      const leaderboard = await this.gamificationService.getLeaderboard(type);

      const response: ApiResponse = {
        success: true,
        data: leaderboard,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getUserRank = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;

      const rank = await this.gamificationService.getUserRank(userId);

      const response: ApiResponse = {
        success: true,
        data: rank,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );
}
