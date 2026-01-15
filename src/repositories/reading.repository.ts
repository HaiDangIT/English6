import { Prisma } from "@prisma/client";
import { prisma } from "../config/database.js";

export class ReadingRepository {
  /**
   * Tạo bài đọc mới
   */
  async create(data: Prisma.ReadingContentCreateInput) {
    return prisma.readingContent.create({
      data,
      include: {
        lesson: {
          select: {
            lessonId: true,
            title: true,
            unit: {
              select: {
                unitId: true,
                title: true,
              },
            },
          },
        },
      },
    });
  }

  /**
   * Lấy tất cả bài đọc với phân trang và filter
   */
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.ReadingContentWhereInput;
    orderBy?: Prisma.ReadingContentOrderByWithRelationInput;
  }) {
    const { skip = 0, take = 20, where, orderBy } = params;

    const [data, total] = await Promise.all([
      prisma.readingContent.findMany({
        skip,
        take,
        ...(where && { where }),
        ...(orderBy && { orderBy }),
        include: {
          lesson: {
            select: {
              lessonId: true,
              title: true,
              unit: {
                select: {
                  unitId: true,
                  title: true,
                },
              },
            },
          },
        },
      }),
      prisma.readingContent.count(where ? { where } : undefined),
    ]);

    return {
      data,
      total,
      page: Math.floor(skip / take) + 1,
      pageSize: take,
      totalPages: Math.ceil(total / take),
    };
  }

  /**
   * Lấy bài đọc theo ID
   */
  async findById(readingId: number) {
    return prisma.readingContent.findUnique({
      where: { readingId },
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
    });
  }

  /**
   * Lấy bài đọc theo lesson
   */
  async findByLessonId(lessonId: number) {
    return prisma.readingContent.findMany({
      where: { lessonId },
      orderBy: { readingId: "asc" },
    });
  }

  /**
   * Lấy bài đọc theo độ khó
   */
  async findByDifficulty(
    difficulty: string,
    params?: { skip?: number; take?: number }
  ) {
    const { skip = 0, take = 20 } = params || {};

    return this.findAll({
      skip,
      take,
      where: { difficulty },
      orderBy: { title: "asc" },
    });
  }

  /**
   * Lấy bài đọc theo chủ đề
   */
  async findByTopic(topic: string, params?: { skip?: number; take?: number }) {
    const { skip = 0, take = 20 } = params || {};

    return this.findAll({
      skip,
      take,
      where: { topic },
      orderBy: { title: "asc" },
    });
  }

  /**
   * Tìm kiếm bài đọc
   */
  async search(keyword: string, params?: { skip?: number; take?: number }) {
    const { skip = 0, take = 20 } = params || {};

    const [data, total] = await Promise.all([
      prisma.readingContent.findMany({
        where: {
          OR: [
            { title: { contains: keyword, mode: "insensitive" } },
            { content: { contains: keyword, mode: "insensitive" } },
            { topic: { contains: keyword, mode: "insensitive" } },
          ],
        },
        skip,
        take,
        orderBy: { title: "asc" },
        include: {
          lesson: {
            select: {
              lessonId: true,
              title: true,
              unit: {
                select: {
                  unitId: true,
                  title: true,
                },
              },
            },
          },
        },
      }),
      prisma.readingContent.count({
        where: {
          OR: [
            { title: { contains: keyword, mode: "insensitive" } },
            { content: { contains: keyword, mode: "insensitive" } },
            { topic: { contains: keyword, mode: "insensitive" } },
          ],
        },
      }),
    ]);

    return {
      data,
      total,
      page: Math.floor(skip / take) + 1,
      pageSize: take,
      totalPages: Math.ceil(total / take),
    };
  }

  /**
   * Cập nhật bài đọc
   */
  async update(readingId: number, data: Prisma.ReadingContentUpdateInput) {
    return prisma.readingContent.update({
      where: { readingId },
      data,
      include: {
        lesson: {
          select: {
            lessonId: true,
            title: true,
          },
        },
      },
    });
  }

  /**
   * Xóa bài đọc
   */
  async delete(readingId: number) {
    return prisma.readingContent.delete({
      where: { readingId },
    });
  }

  /**
   * Xóa nhiều bài đọc
   */
  async deleteMany(readingIds: number[]) {
    return prisma.readingContent.deleteMany({
      where: {
        readingId: {
          in: readingIds,
        },
      },
    });
  }

  /**
   * Đếm số lượng bài đọc theo điều kiện
   */
  async count(where?: Prisma.ReadingContentWhereInput) {
    return prisma.readingContent.count(where ? { where } : undefined);
  }

  /**
   * Kiểm tra bài đọc có tồn tại không
   */
  async exists(readingId: number) {
    const count = await prisma.readingContent.count({
      where: { readingId },
    });
    return count > 0;
  }

  /**
   * Lấy thống kê bài đọc
   */
  async getStatistics() {
    const [total, byDifficulty, byTopic] = await Promise.all([
      prisma.readingContent.count(),
      prisma.readingContent.groupBy({
        by: ["difficulty"],
        _count: true,
      }),
      prisma.readingContent.groupBy({
        by: ["topic"],
        _count: true,
      }),
    ]);

    return {
      total,
      byDifficulty,
      byTopic,
    };
  }
}
