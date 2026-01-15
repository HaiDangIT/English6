import { Prisma } from "@prisma/client";
import { prisma } from "../config/database.js";

export class VocabularyRepository {
  /**
   * Tạo từ vựng mới
   */
  async create(data: Prisma.VocabularyCreateInput) {
    return prisma.vocabulary.create({
      data,
      include: {
        lesson: true,
      },
    });
  }

  /**
   * Lấy tất cả từ vựng với phân trang và filter
   */
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.VocabularyWhereInput;
    orderBy?: Prisma.VocabularyOrderByWithRelationInput;
  }) {
    const { skip = 0, take = 50, where, orderBy } = params;

    const [data, total] = await Promise.all([
      prisma.vocabulary.findMany({
        skip,
        take,
        ...(where && { where }),
        ...(orderBy && { orderBy }),
        include: {
          lesson: {
            select: {
              lessonId: true,
              title: true,
            },
          },
        },
      }),
      prisma.vocabulary.count(where ? { where } : undefined),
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
   * Lấy từ vựng theo ID
   */
  async findById(vocabularyId: number) {
    return prisma.vocabulary.findUnique({
      where: { vocabularyId },
      include: {
        lesson: true,
        questionVocabularies: {
          include: {
            question: true,
          },
        },
      },
    });
  }

  /**
   * Lấy từ vựng theo lesson
   */
  async findByLessonId(lessonId: number) {
    return prisma.vocabulary.findMany({
      where: { lessonId },
      orderBy: { word: "asc" },
    });
  }

  /**
   * Lấy từ vựng theo level
   */
  async findByLevel(level: string) {
    return prisma.vocabulary.findMany({
      where: { level },
      orderBy: { word: "asc" },
    });
  }

  /**
   * Liên kết từ vựng với câu hỏi
   */
  async linkToQuestion(vocabularyId: number, questionId: number) {
    return prisma.questionVocabulary.create({
      data: {
        vocabularyId,
        questionId,
      },
    });
  }

  /**
   * Hủy liên kết từ vựng với câu hỏi
   */
  async unlinkFromQuestion(vocabularyId: number, questionId: number) {
    return prisma.questionVocabulary.delete({
      where: {
        questionId_vocabularyId: {
          vocabularyId,
          questionId,
        },
      },
    });
  }

  /**
   * Tìm kiếm từ vựng theo từ khóa
   */
  async search(keyword: string, params?: { skip?: number; take?: number }) {
    const { skip = 0, take = 50 } = params || {};

    const [data, total] = await Promise.all([
      prisma.vocabulary.findMany({
        where: {
          OR: [
            { word: { contains: keyword, mode: "insensitive" } },
            { meaning: { contains: keyword, mode: "insensitive" } },
            { englishDef: { contains: keyword, mode: "insensitive" } },
          ],
        },
        skip,
        take,
        orderBy: { word: "asc" },
        include: {
          lesson: {
            select: {
              lessonId: true,
              title: true,
            },
          },
        },
      }),
      prisma.vocabulary.count({
        where: {
          OR: [
            { word: { contains: keyword, mode: "insensitive" } },
            { meaning: { contains: keyword, mode: "insensitive" } },
            { englishDef: { contains: keyword, mode: "insensitive" } },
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
   * Cập nhật từ vựng
   */
  async update(vocabularyId: number, data: Prisma.VocabularyUpdateInput) {
    return prisma.vocabulary.update({
      where: { vocabularyId },
      data,
      include: {
        lesson: true,
      },
    });
  }

  /**
   * Xóa từ vựng
   */
  async delete(vocabularyId: number) {
    return prisma.vocabulary.delete({
      where: { vocabularyId },
    });
  }

  /**
   * Xóa nhiều từ vựng
   */
  async deleteMany(vocabularyIds: number[]) {
    return prisma.vocabulary.deleteMany({
      where: {
        vocabularyId: {
          in: vocabularyIds,
        },
      },
    });
  }

  /**
   * Đếm số lượng từ vựng theo điều kiện
   */
  async count(where?: Prisma.VocabularyWhereInput) {
    return prisma.vocabulary.count(where ? { where } : undefined);
  }

  /**
   * Kiểm tra từ vựng có tồn tại không
   */
  async exists(vocabularyId: number) {
    const count = await prisma.vocabulary.count({
      where: { vocabularyId },
    });
    return count > 0;
  }
}
