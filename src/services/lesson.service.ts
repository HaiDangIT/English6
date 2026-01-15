import { LessonRepository } from "../repositories/lesson.repository.js";
import { ProgressRepository } from "../repositories/progress.repository.js";
import { AppError } from "../utils/errors.js";
import { prisma } from "../config/database.js";

export class LessonService {
  private lessonRepository: LessonRepository;
  private progressRepository: ProgressRepository;

  constructor() {
    this.lessonRepository = new LessonRepository();
    this.progressRepository = new ProgressRepository();
  }

  async getLessonById(lessonId: number, userId?: string) {
    const lesson = await this.lessonRepository.findById(lessonId);
    if (!lesson) {
      throw new AppError("Lesson not found", 404);
    }

    // Get user progress if userId provided
    let progress = null;
    if (userId) {
      progress = await this.progressRepository.getLessonProgress(
        userId,
        lessonId
      );
    }

    return {
      lesson,
      progress,
    };
  }

  async getLessonsByUnit(unitId: number, userId?: string) {
    const lessons = await this.lessonRepository.findByUnitId(unitId);

    // Get progress for each lesson if userId provided
    if (userId) {
      const lessonsWithProgress = await Promise.all(
        lessons.map(async (lesson: any) => {
          const progress = await this.progressRepository.getLessonProgress(
            userId,
            lesson.lessonId
          );
          return {
            ...lesson,
            progress,
          };
        })
      );
      return lessonsWithProgress;
    }

    return lessons;
  }

  async getAllLessons() {
    return this.lessonRepository.findAll();
  }

  async updateProgress(
    userId: string,
    lessonId: number,
    completedPercent: number
  ) {
    // Verify lesson exists
    const lesson = await this.lessonRepository.findById(lessonId);
    if (!lesson) {
      throw new AppError("Lesson not found", 404);
    }

    // Update progress
    const progress = await this.progressRepository.updateLessonProgress(
      userId,
      lessonId,
      completedPercent
    );

    return progress;
  }

  async getListeningContent(lessonId: number) {
    const lesson = await this.lessonRepository.findById(lessonId);
    if (!lesson) {
      throw new AppError("Lesson not found", 404);
    }

    if (lesson.lessonType !== "listening") {
      throw new AppError("This lesson is not a listening lesson", 400);
    }

    return this.lessonRepository.getListeningContent(lessonId);
  }

  async getReadingContent(lessonId: number) {
    const lesson = await this.lessonRepository.findById(lessonId);
    if (!lesson) {
      throw new AppError("Lesson not found", 404);
    }

    if (lesson.lessonType !== "reading") {
      throw new AppError("This lesson is not a reading lesson", 400);
    }

    return lesson.readingContent || [];
  }

  async getGrammarContent(lessonId: number) {
    const lesson = await this.lessonRepository.findById(lessonId);
    if (!lesson) {
      throw new AppError("Lesson not found", 404);
    }

    if (lesson.lessonType !== "grammar") {
      throw new AppError("This lesson is not a grammar lesson", 400);
    }

    return lesson.grammarContent || [];
  }

  async getSpeakingContent(lessonId: number) {
    const lesson = await this.lessonRepository.findById(lessonId);
    if (!lesson) {
      throw new AppError("Lesson not found", 404);
    }

    if (lesson.lessonType !== "speaking") {
      throw new AppError("This lesson is not a speaking lesson", 400);
    }

    return lesson.speakingContent || [];
  }

  async getWritingContent(lessonId: number) {
    const lesson = await this.lessonRepository.findById(lessonId);
    if (!lesson) {
      throw new AppError("Lesson not found", 404);
    }

    if (lesson.lessonType !== "writing") {
      throw new AppError("This lesson is not a writing lesson", 400);
    }

    return lesson.writingContent || [];
  }

  async getVocabularyContent(lessonId: number) {
    const lesson = await this.lessonRepository.findById(lessonId);
    if (!lesson) {
      throw new AppError("Lesson not found", 404);
    }

    if (lesson.lessonType !== "vocabulary") {
      throw new AppError("This lesson is not a vocabulary lesson", 400);
    }

    return lesson.vocabularies || [];
  }

  async createLesson(data: any) {
    // Validate unit exists
    const unit = await prisma.unit.findUnique({
      where: { unitId: data.unitId },
    });
    if (!unit) {
      throw new AppError("Unit not found", 404);
    }

    const lesson = await this.lessonRepository.create({
      unit: {
        connect: { unitId: data.unitId },
      },
      title: data.title,
      lessonType: data.lessonType,
      orderNumber: data.orderNumber,
    });

    return lesson;
  }

  async updateLesson(lessonId: number, data: any) {
    const lesson = await this.lessonRepository.findById(lessonId);
    if (!lesson) {
      throw new AppError("Lesson not found", 404);
    }

    // Transform unitId to Prisma relation format
    const updateData: any = { ...data };
    if (data.unitId) {
      const unit = await prisma.unit.findUnique({
        where: { unitId: data.unitId },
      });
      if (!unit) {
        throw new AppError("Unit not found", 404);
      }
      // Convert unitId to nested relation
      delete updateData.unitId;
      updateData.unit = {
        connect: { unitId: data.unitId },
      };
    }

    const updated = await this.lessonRepository.update(lessonId, updateData);
    return updated;
  }

  async deleteLesson(lessonId: number) {
    const lesson = await this.lessonRepository.findById(lessonId);
    if (!lesson) {
      throw new AppError("Lesson not found", 404);
    }

    await this.lessonRepository.delete(lessonId);
    return { message: "Lesson deleted successfully" };
  }
}
