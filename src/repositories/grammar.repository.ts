import { prisma } from "../config/database.js";

export class GrammarRepository {
  async findAll() {
    return prisma.grammarContent.findMany({
      include: {
        lesson: {
          include: {
            unit: true,
          },
        },
      },
      orderBy: {
        grammarId: "asc",
      },
    });
  }

  async findById(id: number) {
    return prisma.grammarContent.findUnique({
      where: { grammarId: id },
      include: {
        lesson: true,
      },
    });
  }

  async findByLesson(lessonId: number) {
    return prisma.grammarContent.findMany({
      where: { lessonId },
    });
  }

  async create(data: any) {
    return prisma.grammarContent.create({
      data,
      include: {
        lesson: true,
      },
    });
  }

  async update(id: number, data: any) {
    return prisma.grammarContent.update({
      where: { grammarId: id },
      data,
      include: {
        lesson: true,
      },
    });
  }

  async delete(id: number) {
    return prisma.grammarContent.delete({
      where: { grammarId: id },
    });
  }
}
