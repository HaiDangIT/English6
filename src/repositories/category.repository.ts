import { prisma } from "../config/database.js";
import { Prisma } from "@prisma/client";

export class CategoryRepository {
  async findAll() {
    return prisma.category.findMany({
      orderBy: {
        name: "asc",
      },
    });
  }

  async findById(categoryId: number) {
    return prisma.category.findUnique({
      where: { categoryId },
      include: {
        questionCategories: {
          include: {
            question: {
              include: {
                lesson: true,
              },
            },
          },
        },
      },
    });
  }

  async findByName(name: string) {
    return prisma.category.findUnique({
      where: { name },
    });
  }

  async create(data: Prisma.CategoryCreateInput) {
    return prisma.category.create({
      data,
    });
  }

  async update(categoryId: number, data: Prisma.CategoryUpdateInput) {
    return prisma.category.update({
      where: { categoryId },
      data,
    });
  }

  async delete(categoryId: number) {
    return prisma.category.delete({
      where: { categoryId },
    });
  }

  async getQuestionsByCategory(categoryId: number) {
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
      },
      orderBy: {
        orderNumber: "asc",
      },
    });
  }

  async linkToQuestion(categoryId: number, questionId: number) {
    return prisma.questionCategory.create({
      data: {
        categoryId,
        questionId,
      },
    });
  }

  async unlinkFromQuestion(categoryId: number, questionId: number) {
    return prisma.questionCategory.delete({
      where: {
        questionId_categoryId: {
          categoryId,
          questionId,
        },
      },
    });
  }

  async getStatistics(categoryId: number) {
    const totalQuestions = await prisma.questionCategory.count({
      where: { categoryId },
    });

    const difficultyStats = await prisma.question.groupBy({
      by: ["difficulty"],
      where: {
        questionCategories: {
          some: {
            categoryId,
          },
        },
      },
      _count: {
        questionId: true,
      },
    });

    return {
      totalQuestions,
      byDifficulty: difficultyStats.map((stat) => ({
        difficulty: stat.difficulty,
        count: stat._count.questionId,
      })),
    };
  }
}
