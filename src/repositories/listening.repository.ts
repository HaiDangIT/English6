import { prisma } from "../config/database.js";
import { Prisma } from "@prisma/client";

export class ListeningContentRepository {
  async findAll() {
    return prisma.listeningContent.findMany({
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
      },
    });
  }

  async findById(listeningId: number) {
    return prisma.listeningContent.findUnique({
      where: { listeningId },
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
      },
    });
  }

  async findByLessonId(lessonId: number) {
    return prisma.listeningContent.findMany({
      where: { lessonId },
    });
  }

  async create(data: Prisma.ListeningContentCreateInput) {
    return prisma.listeningContent.create({
      data,
      include: {
        lesson: true,
      },
    });
  }

  async update(listeningId: number, data: Prisma.ListeningContentUpdateInput) {
    return prisma.listeningContent.update({
      where: { listeningId },
      data,
      include: {
        lesson: true,
      },
    });
  }

  async delete(listeningId: number) {
    return prisma.listeningContent.delete({
      where: { listeningId },
    });
  }
}
