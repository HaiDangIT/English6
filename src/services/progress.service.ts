import { ProgressRepository } from "../repositories/progress.repository.js";
import { AppError } from "../utils/errors.js";
import type { UserProgress } from "@prisma/client";
import { prisma } from "../config/database.js";
import { GamificationService } from "./gamification.service.js";

export class ProgressService {
  private progressRepository: ProgressRepository;
  private gamificationService: GamificationService;

  constructor() {
    this.progressRepository = new ProgressRepository();
    this.gamificationService = new GamificationService();
  }

  async getLessonProgress(userId: string, lessonId: number) {
    const progress = await this.progressRepository.getLessonProgress(
      userId,
      lessonId
    );

    if (!progress) {
      return {
        userId,
        lessonId,
        completedPercent: 0,
        startedAt: null,
        updatedAt: null,
      };
    }

    return progress;
  }

  async getAllLessonProgress(userId: string) {
    return this.progressRepository.getUserLessonProgress(userId);
  }

  async getQuestionProgress(userId: string, questionId: number) {
    const progress = await this.progressRepository.getQuestionProgress(
      userId,
      questionId
    );

    if (!progress) {
      throw new AppError("No progress found for this question", 404);
    }

    return progress;
  }

  async getAllQuestionProgress(userId: string) {
    return this.progressRepository.getUserQuestionProgress(userId);
  }

  async getOverallProgress(userId: string) {
    return this.progressRepository.getOverallProgress(userId);
  }

  async getProgressByUnit(userId: string, unitId: number) {
    // Get total lessons in this unit
    const totalLessonsInUnit =
      await this.progressRepository.getLessonsCountByUnit(unitId);

    // Get user progress for this unit
    const allProgress = await this.progressRepository.getUserLessonProgress(
      userId
    );

    // Filter progress for lessons in this unit
    const unitProgress = allProgress.filter(
      (progress: any) => progress.lesson.unitId === unitId
    );

    const completedLessons = unitProgress.filter(
      (p: any) => p.completedPercent === 100
    ).length;

    const averageProgress =
      unitProgress.length > 0
        ? unitProgress.reduce(
            (sum: number, p: any) => sum + p.completedPercent,
            0
          ) / totalLessonsInUnit
        : 0;

    return {
      unitId,
      lessons: unitProgress,
      totalLessons: totalLessonsInUnit,
      completedLessons,
      averageProgress: Math.round(averageProgress),
    };
  }

  async getProgressByBook(userId: string, bookId: number) {
    const allProgress = await this.progressRepository.getUserLessonProgress(
      userId
    );

    // Filter progress for lessons in this book
    const bookProgress = allProgress.filter(
      (progress: any) => progress.lesson.unit.bookId === bookId
    );

    if (bookProgress.length === 0) {
      return {
        bookId,
        lessons: [],
        totalLessons: 0,
        completedLessons: 0,
        averageProgress: 0,
      };
    }

    const completedLessons = bookProgress.filter(
      (p: any) => p.completedPercent === 100
    ).length;

    const averageProgress =
      bookProgress.reduce(
        (sum: number, p: any) => sum + p.completedPercent,
        0
      ) / bookProgress.length;

    return {
      bookId,
      lessons: bookProgress,
      totalLessons: bookProgress.length,
      completedLessons,
      averageProgress,
    };
  }

  /**
   * Get detailed learning statistics for Flutter app
   * This provides data for the Progress Screen
   */
  async getStatistics(userId: string) {
    // Get all lesson progress
    const allLessonProgress =
      await this.progressRepository.getUserLessonProgress(userId);
    const allQuestionProgress =
      await this.progressRepository.getUserQuestionProgress(userId);

    // Count total lessons and units from database
    const totalLessons = await prisma.lesson.count();
    const totalUnits = await prisma.unit.count();

    // Calculate completed lessons (100%)
    const completedLessons = allLessonProgress.filter(
      (p: any) => p.completedPercent === 100
    ).length;

    // Calculate completed units (all lessons in unit are 100%)
    const unitProgress = new Map<
      number,
      { total: number; completed: number }
    >();

    // Get all lessons grouped by unit
    const lessonsPerUnit = await prisma.lesson.groupBy({
      by: ["unitId"],
      _count: { lessonId: true },
    });

    lessonsPerUnit.forEach((u: any) => {
      unitProgress.set(u.unitId, { total: u._count.lessonId, completed: 0 });
    });

    // Count completed lessons per unit
    allLessonProgress.forEach((p: any) => {
      if (p.completedPercent === 100 && p.lesson?.unitId) {
        const unitData = unitProgress.get(p.lesson.unitId);
        if (unitData) {
          unitData.completed++;
        }
      }
    });

    // Count fully completed units
    let completedUnits = 0;
    unitProgress.forEach((data) => {
      if (data.total > 0 && data.completed >= data.total) {
        completedUnits++;
      }
    });

    // Count vocabulary learned (from question progress)
    const learnedVocabulary = allQuestionProgress.filter(
      (q: any) => q.isCorrect
    ).length;

    // Count by lesson type/skill
    const skillCounts = {
      listeningCompleted: 0,
      speakingCompleted: 0,
      writingCompleted: 0,
      readingCompleted: 0,
      reviewCompleted: 0,
    };

    allLessonProgress.forEach((p: any) => {
      if (p.completedPercent === 100 && p.lesson) {
        const lessonType = (p.lesson.lessonType || "").toLowerCase();
        if (lessonType.includes("listen")) skillCounts.listeningCompleted++;
        else if (lessonType.includes("speak")) skillCounts.speakingCompleted++;
        else if (lessonType.includes("writ")) skillCounts.writingCompleted++;
        else if (lessonType.includes("read")) skillCounts.readingCompleted++;
        else if (lessonType.includes("review") || lessonType.includes("quiz"))
          skillCounts.reviewCompleted++;
      }
    });

    // Calculate streak (consecutive days learning)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let streak = 0;
    let checkDate = new Date(today);

    // Sort progress by date desc
    const sortedProgress = [...allLessonProgress].sort(
      (a: any, b: any) =>
        new Date(b.lastAccessed).getTime() - new Date(a.lastAccessed).getTime()
    );

    // Calculate streak
    const progressDates = new Set(
      sortedProgress.map((p: any) => {
        const d = new Date(p.lastAccessed);
        d.setHours(0, 0, 0, 0);
        return d.getTime();
      })
    );

    while (progressDates.has(checkDate.getTime())) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }

    // Calculate total learning time (estimate: 5 min per lesson progress update)
    const totalMinutes = allLessonProgress.length * 5;

    return {
      totalUnits,
      completedUnits,
      totalLessons,
      completedLessons,
      totalVocabulary: allQuestionProgress.length,
      learnedVocabulary,
      ...skillCounts,
      streak,
      totalMinutes,
    };
  }

  async updateLessonProgress(
    userId: string,
    lessonId: number,
    completedPercent: number
  ) {
    // Get previous progress to check if this is first completion
    const previousProgress = await this.progressRepository.getLessonProgress(
      userId,
      lessonId
    );
    const wasCompleted = previousProgress?.completedPercent === 100;

    const result = await this.progressRepository.updateLessonProgress(
      userId,
      lessonId,
      completedPercent
    );

    // Add XP when lesson is completed for the first time
    if (completedPercent === 100 && !wasCompleted) {
      try {
        await this.gamificationService.addXpForLesson(userId, true);
      } catch (e) {
        // Log but don't fail the request
        console.error("Failed to add XP for lesson:", e);
      }
    }

    return result;
  }

  async updateQuestionProgress(
    userId: string,
    questionId: number,
    isCorrect: boolean,
    userAnswerJson?: string
  ) {
    const result = await this.progressRepository.updateQuestionProgress(
      userId,
      questionId,
      isCorrect,
      userAnswerJson
    );

    // Add XP for answering questions
    try {
      await this.gamificationService.addXpForQuestion(userId, isCorrect);
    } catch (e) {
      // Log but don't fail the request
      console.error("Failed to add XP for question:", e);
    }

    return result;
  }
}
