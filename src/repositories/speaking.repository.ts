import { prisma } from "../config/database.js";

export class SpeakingRepository {
  async findAll() {
    return prisma.speakingContent.findMany({
      include: {
        lesson: {
          include: {
            unit: true,
          },
        },
      },
      orderBy: {
        speakingId: "asc",
      },
    });
  }

  async findById(id: number) {
    return prisma.speakingContent.findUnique({
      where: { speakingId: id },
      include: {
        lesson: true,
      },
    });
  }

  async findByLesson(lessonId: number) {
    return prisma.speakingContent.findMany({
      where: { lessonId },
    });
  }

  async create(data: any) {
    return prisma.speakingContent.create({
      data,
      include: {
        lesson: true,
      },
    });
  }

  async update(id: number, data: any) {
    return prisma.speakingContent.update({
      where: { speakingId: id },
      data,
      include: {
        lesson: true,
      },
    });
  }

  async delete(id: number) {
    return prisma.speakingContent.delete({
      where: { speakingId: id },
    });
  }
}
