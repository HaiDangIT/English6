import { prisma } from "../config/database.js";
import { Prisma, QuestionType } from "@prisma/client";

export class QuestionRepository {
  async findAll() {
    return prisma.question.findMany({
      include: {
        lesson: {
          include: {
            unit: {
              include: {
                book: true,
              },
            },
          },
        },
        questionVocabularies: {
          include: {
            vocabulary: true,
          },
        },
        questionCategories: {
          include: {
            category: true,
          },
        },
      },
      orderBy: [{ lessonId: "asc" }, { orderNumber: "asc" }],
    });
  }

  async findById(questionId: number) {
    return prisma.question.findUnique({
      where: { questionId },
      include: {
        lesson: {
          include: {
            unit: true,
          },
        },
        questionVocabularies: {
          include: {
            vocabulary: true,
          },
        },
        questionCategories: {
          include: {
            category: true,
          },
        },
      },
    });
  }

  async findByLessonId(lessonId: number) {
    return prisma.question.findMany({
      where: { lessonId },
      orderBy: {
        orderNumber: "asc",
      },
      include: {
        questionVocabularies: {
          include: {
            vocabulary: true,
          },
        },
        questionCategories: {
          include: {
            category: true,
          },
        },
      },
    });
  }

  async findByType(questionType: QuestionType) {
    return prisma.question.findMany({
      where: { questionType },
      include: {
        lesson: {
          include: {
            unit: true,
          },
        },
      },
    });
  }

  async findByCategory(categoryId: number) {
    return prisma.question.findMany({
      where: {
        questionCategories: {
          some: {
            categoryId,
          },
        },
      },
      include: {
        lesson: true,
        questionCategories: {
          include: {
            category: true,
          },
        },
      },
    });
  }

  async findByDifficulty(difficulty: string) {
    return prisma.question.findMany({
      where: { difficulty },
      include: {
        lesson: true,
      },
    });
  }

  async create(data: Prisma.QuestionCreateInput) {
    return prisma.question.create({
      data,
    });
  }

  async update(questionId: number, data: Prisma.QuestionUpdateInput) {
    return prisma.question.update({
      where: { questionId },
      data,
    });
  }

  async delete(questionId: number) {
    return prisma.question.delete({
      where: { questionId },
    });
  }

  async getUserAnswer(userId: string, questionId: number) {
    return prisma.userQuestionProgress.findUnique({
      where: {
        userId_questionId: {
          userId,
          questionId,
        },
      },
    });
  }

  async saveUserAnswer(
    userId: string,
    questionId: number,
    userAnswerJson: any,
    score: number,
    isCorrect: boolean
  ) {
    return prisma.userQuestionProgress.upsert({
      where: {
        userId_questionId: {
          userId,
          questionId,
        },
      },
      update: {
        userAnswerJson,
        score,
        isCorrect,
      },
      create: {
        userId,
        questionId,
        userAnswerJson,
        score,
        isCorrect,
      },
    });
  }

  async getUserQuestionProgress(userId: string, lessonId: number) {
    const questions = await this.findByLessonId(lessonId);
    const questionIds = questions.map((q: any) => q.questionId);

    return prisma.userQuestionProgress.findMany({
      where: {
        userId,
        questionId: {
          in: questionIds,
        },
      },
      include: {
        question: true,
      },
    });
  }
}
