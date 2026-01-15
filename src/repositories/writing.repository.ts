import { prisma } from "../config/database.js";

export class WritingRepository {
  async findAll() {
    return prisma.writingContent.findMany({
      include: {
        lesson: {
          include: {
            unit: true,
          },
        },
      },
      orderBy: {
        writingId: "asc",
      },
    });
  }

  async findById(id: number) {
    return prisma.writingContent.findUnique({
      where: { writingId: id },
      include: {
        lesson: true,
      },
    });
  }

  async findByLesson(lessonId: number) {
    return prisma.writingContent.findMany({
      where: { lessonId },
    });
  }

  async create(data: any) {
    return prisma.writingContent.create({
      data,
      include: {
        lesson: true,
      },
    });
  }

  async update(id: number, data: any) {
    return prisma.writingContent.update({
      where: { writingId: id },
      data,
      include: {
        lesson: true,
      },
    });
  }

  async delete(id: number) {
    return prisma.writingContent.delete({
      where: { writingId: id },
    });
  }
}
