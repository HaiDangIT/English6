import { GamificationRepository } from "../repositories/gamification.repository.js";
import { AppError } from "../utils/errors.js";

// XP rewards configuration
const XP_REWARDS = {
  COMPLETE_LESSON: 20,
  CORRECT_ANSWER: 5,
  WRONG_ANSWER: 1,
  DAILY_LOGIN: 10,
  STREAK_BONUS_MULTIPLIER: 0.1, // 10% bonus per streak day
  MAX_STREAK_BONUS: 2.0, // Max 200% bonus
};

export class GamificationService {
  private gamificationRepository: GamificationRepository;

  constructor() {
    this.gamificationRepository = new GamificationRepository();
  }

  // ============================================
  // XP & LEVEL
  // ============================================

  async addXpForLesson(userId: string, lessonCompleted: boolean) {
    const baseXp = lessonCompleted
      ? XP_REWARDS.COMPLETE_LESSON
      : XP_REWARDS.DAILY_LOGIN;

    // Get streak for bonus calculation
    const streakData = await this.gamificationRepository.getStreak(userId);
    const streakBonus = Math.min(
      streakData.streakCount * XP_REWARDS.STREAK_BONUS_MULTIPLIER,
      XP_REWARDS.MAX_STREAK_BONUS
    );

    const totalXp = Math.round(baseXp * (1 + streakBonus));

    // Add XP
    const updatedUser = await this.gamificationRepository.addXp(
      userId,
      totalXp
    );

    // Record daily activity
    await this.gamificationRepository.recordDailyActivity(userId, {
      lessonsCount: lessonCompleted ? 1 : 0,
      xpEarned: totalXp,
      minutesSpent: lessonCompleted ? 10 : 0, // Estimate 10 min per lesson
    });

    // Update streak
    await this.gamificationRepository.updateStreak(userId);

    // Check for new achievements
    const newAchievements =
      await this.gamificationRepository.checkAndAwardAchievements(userId);

    return {
      xpEarned: totalXp,
      streakBonus: Math.round(streakBonus * 100),
      user: updatedUser,
      newAchievements,
    };
  }

  async addXpForQuestion(userId: string, isCorrect: boolean) {
    const xp = isCorrect ? XP_REWARDS.CORRECT_ANSWER : XP_REWARDS.WRONG_ANSWER;

    const updatedUser = await this.gamificationRepository.addXp(userId, xp);

    await this.gamificationRepository.recordDailyActivity(userId, {
      xpEarned: xp,
    });

    return {
      xpEarned: xp,
      isCorrect,
      user: updatedUser,
    };
  }

  async getUserStats(userId: string) {
    const stats = await this.gamificationRepository.getUserStats(userId);
    if (!stats) {
      throw new AppError("User not found", 404);
    }

    const rank = await this.gamificationRepository.getUserRank(userId);

    return {
      ...stats,
      rank,
    };
  }

  // ============================================
  // STREAK
  // ============================================

  async getStreak(userId: string) {
    return this.gamificationRepository.getStreak(userId);
  }

  async updateStreak(userId: string) {
    const result = await this.gamificationRepository.updateStreak(userId);
    if (!result) {
      throw new AppError("User not found", 404);
    }
    return result;
  }

  // ============================================
  // DAILY ACTIVITY & WEEKLY PROGRESS
  // ============================================

  async getWeeklyActivity(userId: string) {
    return this.gamificationRepository.getWeeklyActivity(userId);
  }

  async recordActivity(
    userId: string,
    data: { lessonsCount?: number; xpEarned?: number; minutesSpent?: number }
  ) {
    return this.gamificationRepository.recordDailyActivity(userId, data);
  }

  // ============================================
  // ACHIEVEMENTS
  // ============================================

  async getAllAchievements() {
    return this.gamificationRepository.getAllAchievements();
  }

  async getUserAchievements(userId: string) {
    return this.gamificationRepository.getUserAchievements(userId);
  }

  async checkAchievements(userId: string) {
    return this.gamificationRepository.checkAndAwardAchievements(userId);
  }

  // ============================================
  // LEADERBOARD
  // ============================================

  async getLeaderboard(type: "weekly" | "monthly" | "allTime" = "weekly") {
    return this.gamificationRepository.getLeaderboard(type);
  }

  async getUserRank(userId: string) {
    const rank = await this.gamificationRepository.getUserRank(userId);
    if (!rank) {
      throw new AppError("User not found", 404);
    }
    return { rank };
  }
}
