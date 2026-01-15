import { prisma } from "../config/database.js";
import { Prisma } from "@prisma/client";

export class AchievementRepository {
  async findAll() {
    return prisma.achievement.findMany({
      orderBy: {
        title: "asc",
      },
    });
  }

  async findById(achievementId: string) {
    return prisma.achievement.findUnique({
      where: { achievementId },
      include: {
        userAchievements: {
          include: {
            user: {
              select: {
                userId: true,
                fullName: true,
                email: true,
              },
            },
          },
        },
      },
    });
  }

  async create(data: Prisma.AchievementCreateInput) {
    return prisma.achievement.create({
      data,
    });
  }

  async update(achievementId: string, data: Prisma.AchievementUpdateInput) {
    return prisma.achievement.update({
      where: { achievementId },
      data,
    });
  }

  async delete(achievementId: string) {
    return prisma.achievement.delete({
      where: { achievementId },
    });
  }

  async getUsersWithAchievement(achievementId: string) {
    return prisma.userAchievement.findMany({
      where: { achievementId },
      include: {
        user: {
          select: {
            userId: true,
            fullName: true,
            email: true,
            xp: true,
            level: true,
          },
        },
      },
      orderBy: {
        awardedAt: "desc",
      },
    });
  }
}

export class UserAchievementRepository {
  async findByUserId(userId: string) {
    return prisma.userAchievement.findMany({
      where: { userId },
      include: {
        achievement: true,
      },
      orderBy: {
        awardedAt: "desc",
      },
    });
  }

  async awardAchievement(userId: string, achievementId: string) {
    return prisma.userAchievement.create({
      data: {
        userId,
        achievementId,
      },
      include: {
        achievement: true,
      },
    });
  }

  async removeAchievement(userId: string, achievementId: string) {
    return prisma.userAchievement.delete({
      where: {
        userId_achievementId: {
          userId,
          achievementId,
        },
      },
    });
  }

  async hasAchievement(userId: string, achievementId: string) {
    const achievement = await prisma.userAchievement.findUnique({
      where: {
        userId_achievementId: {
          userId,
          achievementId,
        },
      },
    });
    return achievement !== null;
  }
}
