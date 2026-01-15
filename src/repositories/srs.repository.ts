import { prisma } from "../config/database.js";
import { Prisma } from "@prisma/client";

export class UserSrsItemRepository {
  async findByUserId(userId: string) {
    return prisma.userSrsItem.findMany({
      where: { userId },
      orderBy: {
        nextReviewAt: "asc",
      },
    });
  }

  async findById(id: string) {
    return prisma.userSrsItem.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            userId: true,
            fullName: true,
            email: true,
          },
        },
      },
    });
  }

  async findDueForReview(userId: string) {
    return prisma.userSrsItem.findMany({
      where: {
        userId,
        nextReviewAt: {
          lte: new Date(),
        },
      },
      orderBy: {
        nextReviewAt: "asc",
      },
    });
  }

  async findByContentId(
    userId: string,
    contentId: string,
    contentType: string
  ) {
    return prisma.userSrsItem.findFirst({
      where: {
        userId,
        contentId,
        contentType,
      },
    });
  }

  async create(data: Prisma.UserSrsItemCreateInput) {
    return prisma.userSrsItem.create({
      data,
    });
  }

  async update(id: string, data: Prisma.UserSrsItemUpdateInput) {
    return prisma.userSrsItem.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return prisma.userSrsItem.delete({
      where: { id },
    });
  }

  async updateReview(id: string, quality: number) {
    const srsItem = await this.findById(id);
    if (!srsItem) {
      throw new Error("SRS item not found");
    }

    // SM-2 Algorithm
    let { easinessFactor, repetitions, interval } = srsItem;

    // Calculate new easiness factor
    easinessFactor = Math.max(
      1.3,
      easinessFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    );

    // Calculate new interval
    if (quality < 3) {
      // Failed review
      repetitions = 0;
      interval = 1;
    } else {
      // Passed review
      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 6;
      } else {
        interval = Math.round(interval * easinessFactor);
      }
      repetitions += 1;
    }

    // Calculate next review date
    const nextReviewAt = new Date();
    nextReviewAt.setDate(nextReviewAt.getDate() + interval);

    return this.update(id, {
      easinessFactor,
      repetitions,
      interval,
      nextReviewAt,
    });
  }

  async getStatistics(userId: string) {
    const [total, dueToday, learning, mastered] = await Promise.all([
      prisma.userSrsItem.count({ where: { userId } }),
      prisma.userSrsItem.count({
        where: {
          userId,
          nextReviewAt: {
            lte: new Date(),
          },
        },
      }),
      prisma.userSrsItem.count({
        where: {
          userId,
          repetitions: {
            lt: 5,
          },
        },
      }),
      prisma.userSrsItem.count({
        where: {
          userId,
          repetitions: {
            gte: 5,
          },
        },
      }),
    ]);

    return {
      total,
      dueToday,
      learning,
      mastered,
    };
  }
}
