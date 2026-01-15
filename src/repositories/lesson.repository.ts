import { prisma } from "../config/database.js";
import { Prisma } from "@prisma/client";

export class LessonRepository {
  async findById(lessonId: number) {
    return prisma.lesson.findUnique({
      where: { lessonId },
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
        listeningContent: true,
        readingContent: true,
        grammarContent: true,
        speakingContent: true,
        writingContent: true,
        vocabularies: {
          orderBy: {
            word: "asc",
          },
        },
        questions: {
          orderBy: {
            orderNumber: "asc",
          },
        },
      },
    });
  }

  async findByUnitId(unitId: number) {
    return prisma.lesson.findMany({
      where: { unitId },
      orderBy: {
        orderNumber: "asc",
      },
      include: {
        listeningContent: true,
        readingContent: true,
        grammarContent: true,
        speakingContent: true,
        writingContent: true,
        vocabularies: true,
        questions: true,
      },
    });
  }

  async findAll() {
    return prisma.lesson.findMany({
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
      orderBy: [
        { unit: { book: { gradeId: "asc" } } },
        { unit: { orderNumber: "asc" } },
        { orderNumber: "asc" },
      ],
    });
  }

  async create(data: Prisma.LessonCreateInput) {
    return prisma.lesson.create({
      data,
      include: {
        unit: true,
      },
    });
  }

  async update(lessonId: number, data: Prisma.LessonUpdateInput) {
    return prisma.lesson.update({
      where: { lessonId },
      data,
    });
  }

  async delete(lessonId: number) {
    return prisma.lesson.delete({
      where: { lessonId },
    });
  }

  async getListeningContent(lessonId: number) {
    return prisma.listeningContent.findMany({
      where: { lessonId },
    });
  }

  async addListeningContent(data: Prisma.ListeningContentCreateInput) {
    return prisma.listeningContent.create({
      data,
    });
  }
}
