import { Prisma } from "@prisma/client";
import { prisma } from "../config/database.js";

export class ProgressRepository {
  async getLessonsCountByUnit(unitId: number): Promise<number> {
    return prisma.lesson.count({
      where: { unitId },
    });
  }

  async getLessonProgress(userId: string, lessonId: number) {
    return prisma.userProgress.findUnique({
      where: {
        userId_lessonId: {
          userId,
          lessonId,
        },
      },
      include: {
        lesson: {
          include: {
            unit: true,
          },
        },
      },
    });
  }

  async getUserLessonProgress(userId: string) {
    return prisma.userProgress.findMany({
      where: { userId },
      include: {
        lesson: {
          include: {
            unit: {
              include: {
                book: {
                  include: {
                    grade: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        lastAccessed: "desc",
      },
    });
  }

  async updateLessonProgress(
    userId: string,
    lessonId: number,
    completedPercent: number
  ) {
    return prisma.userProgress.upsert({
      where: {
        userId_lessonId: {
          userId,
          lessonId,
        },
      },
      update: {
        completedPercent,
        lastAccessed: new Date(),
      },
      create: {
        userId,
        lessonId,
        completedPercent,
        lastAccessed: new Date(),
      },
      include: {
        lesson: {
          include: {
            unit: true,
          },
        },
      },
    });
  }

  async getQuestionProgress(userId: string, questionId: number) {
    return prisma.userQuestionProgress.findUnique({
      where: {
        userId_questionId: {
          userId,
          questionId,
        },
      },
      include: {
        question: true,
      },
    });
  }

  async getUserQuestionProgress(userId: string) {
    return prisma.userQuestionProgress.findMany({
      where: { userId },
      include: {
        question: {
          include: {
            lesson: {
              include: {
                unit: true,
              },
            },
          },
        },
      },
      orderBy: {
        attemptedAt: "desc",
      },
    });
  }

  async updateQuestionProgress(
    userId: string,
    questionId: number,
    isCorrect: boolean,
    userAnswerJson?: string
  ) {
    return prisma.userQuestionProgress.upsert({
      where: {
        userId_questionId: {
          userId,
          questionId,
        },
      },
      update: {
        isCorrect,
        userAnswerJson: userAnswerJson ?? Prisma.JsonNull,
        attemptedAt: new Date(),
      },
      create: {
        userId,
        questionId,
        isCorrect,
        userAnswerJson: userAnswerJson ?? Prisma.JsonNull,
        attemptedAt: new Date(),
      },
      include: {
        question: true,
      },
    });
  }

  async getOverallProgress(userId: string) {
    const lessonProgress = await this.getUserLessonProgress(userId);
    const questionProgress = await this.getUserQuestionProgress(userId);

    const totalLessons = lessonProgress.length;
    const completedLessons = lessonProgress.filter(
      (lp: any) => lp.completedPercent === 100
    ).length;

    const totalQuestions = questionProgress.length;
    const correctQuestions = questionProgress.filter(
      (qp: any) => qp.isCorrect
    ).length;

    return {
      lessons: {
        total: totalLessons,
        completed: completedLessons,
        percentage:
          totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0,
      },
      questions: {
        total: totalQuestions,
        correct: correctQuestions,
        percentage:
          totalQuestions > 0 ? (correctQuestions / totalQuestions) * 100 : 0,
      },
    };
  }
}
