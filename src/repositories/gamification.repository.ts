import { prisma } from "../config/database.js";

// Type for daily activity
type DailyActivityData = {
  lessonsCount?: number;
  xpEarned?: number;
  minutesSpent?: number;
};

export class GamificationRepository {
  // ============================================
  // XP & LEVEL
  // ============================================

  async addXp(userId: string, xpAmount: number) {
    const user = await prisma.user.update({
      where: { userId },
      data: {
        xp: { increment: xpAmount },
      },
      select: {
        userId: true,
        xp: true,
        level: true,
        fullName: true,
      },
    });

    // Check if user should level up
    const newLevel = this.calculateLevel(user.xp);
    if (newLevel > user.level) {
      return prisma.user.update({
        where: { userId },
        data: { level: newLevel },
        select: {
          userId: true,
          xp: true,
          level: true,
          fullName: true,
        },
      });
    }

    return user;
  }

  calculateLevel(xp: number): number {
    // Level formula: Level N requires N*100 XP total
    // Level 1: 0 XP, Level 2: 100 XP, Level 3: 300 XP, Level 4: 600 XP...
    let level = 1;
    let requiredXp = 0;
    while (xp >= requiredXp + level * 100) {
      requiredXp += level * 100;
      level++;
    }
    return level;
  }

  getXpForNextLevel(currentLevel: number, currentXp: number): number {
    let requiredXp = 0;
    for (let l = 1; l < currentLevel; l++) {
      requiredXp += l * 100;
    }
    return requiredXp + currentLevel * 100 - currentXp;
  }

  async getUserStats(userId: string) {
    const user = await prisma.user.findUnique({
      where: { userId },
      select: {
        userId: true,
        fullName: true,
        xp: true,
        level: true,
        streakCount: true,
        lastStudyAt: true,
        avatarUrl: true,
      },
    });

    if (!user) return null;

    const xpForNextLevel = this.getXpForNextLevel(user.level, user.xp);
    const xpProgressInLevel = user.level * 100 - xpForNextLevel;
    const xpRequiredForLevel = user.level * 100;

    return {
      ...user,
      xpForNextLevel,
      xpProgressInLevel,
      xpRequiredForLevel,
      xpProgressPercent: Math.round(
        (xpProgressInLevel / xpRequiredForLevel) * 100
      ),
    };
  }

  // ============================================
  // STREAK
  // ============================================

  async updateStreak(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const user = await prisma.user.findUnique({
      where: { userId },
      select: { lastStudyAt: true, streakCount: true },
    });

    if (!user) return null;

    let newStreakCount = user.streakCount;
    const lastStudy = user.lastStudyAt ? new Date(user.lastStudyAt) : null;

    if (lastStudy) {
      lastStudy.setHours(0, 0, 0, 0);
      const diffDays = Math.floor(
        (today.getTime() - lastStudy.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (diffDays === 0) {
        // Already studied today, no change
      } else if (diffDays === 1) {
        // Consecutive day, increase streak
        newStreakCount++;
      } else {
        // Missed a day, reset streak
        newStreakCount = 1;
      }
    } else {
      // First time studying
      newStreakCount = 1;
    }

    return prisma.user.update({
      where: { userId },
      data: {
        streakCount: newStreakCount,
        lastStudyAt: new Date(),
      },
      select: {
        streakCount: true,
        lastStudyAt: true,
      },
    });
  }

  async getStreak(userId: string) {
    const user = await prisma.user.findUnique({
      where: { userId },
      select: { streakCount: true, lastStudyAt: true },
    });

    if (!user) return { streakCount: 0, isActiveToday: false };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let isActiveToday = false;
    if (user.lastStudyAt) {
      const lastStudy = new Date(user.lastStudyAt);
      lastStudy.setHours(0, 0, 0, 0);
      isActiveToday = lastStudy.getTime() === today.getTime();
    }

    return {
      streakCount: user.streakCount,
      isActiveToday,
      lastStudyAt: user.lastStudyAt,
    };
  }

  // ============================================
  // DAILY ACTIVITY
  // ============================================

  async recordDailyActivity(
    userId: string,
    data: { lessonsCount?: number; xpEarned?: number; minutesSpent?: number }
  ) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return prisma.dailyActivity.upsert({
      where: {
        userId_date: { userId, date: today },
      },
      create: {
        userId,
        date: today,
        lessonsCount: data.lessonsCount || 0,
        xpEarned: data.xpEarned || 0,
        minutesSpent: data.minutesSpent || 0,
      },
      update: {
        lessonsCount: { increment: data.lessonsCount || 0 },
        xpEarned: { increment: data.xpEarned || 0 },
        minutesSpent: { increment: data.minutesSpent || 0 },
      },
    });
  }

  async getWeeklyActivity(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 6);

    const activities = await prisma.dailyActivity.findMany({
      where: {
        userId,
        date: {
          gte: weekAgo,
          lte: today,
        },
      },
      orderBy: { date: "asc" },
    });

    // Create array for all 7 days
    const weeklyData = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(weekAgo);
      date.setDate(date.getDate() + i);
      date.setHours(0, 0, 0, 0);

      const activity = activities.find((a: any) => {
        const actDate = new Date(a.date);
        actDate.setHours(0, 0, 0, 0);
        return actDate.getTime() === date.getTime();
      });

      weeklyData.push({
        date: date.toISOString().split("T")[0],
        dayOfWeek: date.getDay(),
        lessonsCount: activity?.lessonsCount || 0,
        xpEarned: activity?.xpEarned || 0,
        minutesSpent: activity?.minutesSpent || 0,
        isActive: !!activity && activity.lessonsCount > 0,
      });
    }

    return weeklyData;
  }

  // ============================================
  // ACHIEVEMENTS
  // ============================================

  async getAllAchievements() {
    return prisma.achievement.findMany({
      orderBy: { title: "asc" },
    });
  }

  async getUserAchievements(userId: string) {
    return prisma.userAchievement.findMany({
      where: { userId },
      include: { achievement: true },
      orderBy: { awardedAt: "desc" },
    });
  }

  async awardAchievement(userId: string, achievementId: string) {
    // Check if already awarded
    const existing = await prisma.userAchievement.findUnique({
      where: { userId_achievementId: { userId, achievementId } },
    });

    if (existing) return null;

    return prisma.userAchievement.create({
      data: { userId, achievementId },
      include: { achievement: true },
    });
  }

  async checkAndAwardAchievements(userId: string) {
    const user = await prisma.user.findUnique({
      where: { userId },
      select: { streakCount: true, xp: true, level: true },
    });

    if (!user) return [];

    // Get all achievements
    const allAchievements = await prisma.achievement.findMany();
    const userAchievements = await prisma.userAchievement.findMany({
      where: { userId },
      select: { achievementId: true },
    });

    const earnedIds = new Set(userAchievements.map((ua) => ua.achievementId));
    const newlyAwarded = [];

    // Count completed lessons
    const completedLessons = await prisma.userProgress.count({
      where: { userId, completedPercent: 100 },
    });

    for (const achievement of allAchievements) {
      if (earnedIds.has(achievement.achievementId)) continue;

      const req = achievement.requirement as Record<string, number> | null;
      if (!req) continue;

      let shouldAward = false;

      if (req.streak && user.streakCount >= req.streak) {
        shouldAward = true;
      }
      if (req.xp && user.xp >= req.xp) {
        shouldAward = true;
      }
      if (req.level && user.level >= req.level) {
        shouldAward = true;
      }
      if (req.lessonsCompleted && completedLessons >= req.lessonsCompleted) {
        shouldAward = true;
      }

      if (shouldAward) {
        const awarded = await this.awardAchievement(
          userId,
          achievement.achievementId
        );
        if (awarded) newlyAwarded.push(awarded);
      }
    }

    return newlyAwarded;
  }

  // ============================================
  // LEADERBOARD
  // ============================================

  async getLeaderboard(
    type: "weekly" | "monthly" | "allTime" = "weekly",
    limit: number = 10
  ) {
    if (type === "allTime") {
      return prisma.user.findMany({
        select: {
          userId: true,
          fullName: true,
          xp: true,
          level: true,
          avatarUrl: true,
        },
        orderBy: { xp: "desc" },
        take: limit,
      });
    }

    // For weekly/monthly, aggregate from daily activities
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startDate = new Date(today);
    if (type === "weekly") {
      startDate.setDate(startDate.getDate() - 7);
    } else {
      startDate.setDate(startDate.getDate() - 30);
    }

    const leaderboardData = await prisma.dailyActivity.groupBy({
      by: ["userId"],
      _sum: { xpEarned: true },
      where: {
        date: { gte: startDate },
      },
      orderBy: { _sum: { xpEarned: "desc" } },
      take: limit,
    });

    // Get user details
    const userIds = leaderboardData.map((d: any) => d.userId);
    const users = await prisma.user.findMany({
      where: { userId: { in: userIds } },
      select: {
        userId: true,
        fullName: true,
        xp: true,
        level: true,
        avatarUrl: true,
      },
    });

    const userMap = new Map(users.map((u) => [u.userId, u]));

    return leaderboardData.map((d: any, index: number) => ({
      rank: index + 1,
      ...userMap.get(d.userId),
      periodXp: d._sum.xpEarned || 0,
    }));
  }

  async getUserRank(userId: string) {
    const userXp = await prisma.user.findUnique({
      where: { userId },
      select: { xp: true },
    });

    if (!userXp) return null;

    const higherRanked = await prisma.user.count({
      where: { xp: { gt: userXp.xp } },
    });

    return higherRanked + 1;
  }
}
