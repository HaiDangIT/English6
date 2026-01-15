import { ReadingRepository } from "../repositories/reading.repository.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";

export class ReadingService {
  private readingRepository: ReadingRepository;

  constructor() {
    this.readingRepository = new ReadingRepository();
  }

  /**
   * Tạo bài đọc mới
   */
  async createReading(data: {
    lessonId: number;
    title: string;
    content: string;
    imageUrl?: string;
    topic?: string;
    difficulty?: string;
    wordCount?: number;
    estimatedTime?: number;
  }) {
    // Validate required fields
    if (!data.lessonId || !data.title || !data.content) {
      throw new ValidationError("LessonId, title, and content are required");
    }

    // Validate difficulty if provided
    const validDifficulties = ["easy", "medium", "hard"];
    if (data.difficulty && !validDifficulties.includes(data.difficulty)) {
      throw new ValidationError(
        `Difficulty must be one of: ${validDifficulties.join(", ")}`
      );
    }

    // Auto calculate word count if not provided
    const wordCount = data.wordCount || this.calculateWordCount(data.content);

    // Auto calculate estimated time if not provided (avg reading speed: 200 words/min)
    const estimatedTime = data.estimatedTime || Math.ceil(wordCount / 200);

    return this.readingRepository.create({
      title: data.title,
      content: data.content,
      imageUrl: data.imageUrl || null,
      topic: data.topic || null,
      difficulty: data.difficulty || null,
      wordCount,
      estimatedTime,
      lesson: {
        connect: { lessonId: data.lessonId },
      },
    });
  }

  /**
   * Lấy danh sách bài đọc
   */
  async getReadings(params: {
    page?: number;
    pageSize?: number;
    lessonId?: number;
    difficulty?: string;
    topic?: string;
    search?: string;
  }) {
    const page = params.page || 1;
    const pageSize = params.pageSize || 20;
    const skip = (page - 1) * pageSize;

    // If search is provided, use search method
    if (params.search) {
      return this.readingRepository.search(params.search, {
        skip,
        take: pageSize,
      });
    }

    // Build where clause
    const where: any = {};
    if (params.lessonId) where.lessonId = params.lessonId;
    if (params.difficulty) where.difficulty = params.difficulty;
    if (params.topic) where.topic = params.topic;

    return this.readingRepository.findAll({
      skip,
      take: pageSize,
      where,
      orderBy: { title: "asc" },
    });
  }

  /**
   * Lấy bài đọc theo ID
   */
  async getReadingById(readingId: number) {
    const reading = await this.readingRepository.findById(readingId);
    if (!reading) {
      throw new NotFoundError("Reading content not found");
    }
    return reading;
  }

  /**
   * Lấy bài đọc theo lesson
   */
  async getReadingsByLesson(lessonId: number) {
    return this.readingRepository.findByLessonId(lessonId);
  }

  /**
   * Lấy bài đọc theo độ khó
   */
  async getReadingsByDifficulty(
    difficulty: string,
    params?: { page?: number; pageSize?: number }
  ) {
    const validDifficulties = ["easy", "medium", "hard"];
    if (!validDifficulties.includes(difficulty)) {
      throw new ValidationError(
        `Difficulty must be one of: ${validDifficulties.join(", ")}`
      );
    }

    const page = params?.page || 1;
    const pageSize = params?.pageSize || 20;
    const skip = (page - 1) * pageSize;

    return this.readingRepository.findByDifficulty(difficulty, {
      skip,
      take: pageSize,
    });
  }

  /**
   * Lấy bài đọc theo chủ đề
   */
  async getReadingsByTopic(
    topic: string,
    params?: { page?: number; pageSize?: number }
  ) {
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 20;
    const skip = (page - 1) * pageSize;

    return this.readingRepository.findByTopic(topic, { skip, take: pageSize });
  }

  /**
   * Tìm kiếm bài đọc
   */
  async searchReadings(
    keyword: string,
    params?: { page?: number; pageSize?: number }
  ) {
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 20;
    const skip = (page - 1) * pageSize;

    return this.readingRepository.search(keyword, { skip, take: pageSize });
  }

  /**
   * Cập nhật bài đọc
   */
  async updateReading(
    readingId: number,
    data: {
      lessonId?: number;
      title?: string;
      content?: string;
      imageUrl?: string;
      topic?: string;
      difficulty?: string;
      wordCount?: number;
      estimatedTime?: number;
    }
  ) {
    // Check if reading exists
    const exists = await this.readingRepository.exists(readingId);
    if (!exists) {
      throw new NotFoundError("Reading content not found");
    }

    // Validate difficulty if provided
    if (data.difficulty) {
      const validDifficulties = ["easy", "medium", "hard"];
      if (!validDifficulties.includes(data.difficulty)) {
        throw new ValidationError(
          `Difficulty must be one of: ${validDifficulties.join(", ")}`
        );
      }
    }

    const updateData: any = {
      ...(data.title && { title: data.title }),
      ...(data.content && { content: data.content }),
      ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
      ...(data.topic !== undefined && { topic: data.topic }),
      ...(data.difficulty !== undefined && { difficulty: data.difficulty }),
      ...(data.wordCount !== undefined && { wordCount: data.wordCount }),
      ...(data.estimatedTime !== undefined && {
        estimatedTime: data.estimatedTime,
      }),
    };

    // Auto recalculate word count if content is updated
    if (data.content) {
      updateData.wordCount =
        data.wordCount || this.calculateWordCount(data.content);
      updateData.estimatedTime =
        data.estimatedTime || Math.ceil(updateData.wordCount / 200);
    }

    // Handle lesson connection
    if (data.lessonId) {
      updateData.lesson = { connect: { lessonId: data.lessonId } };
    }

    return this.readingRepository.update(readingId, updateData);
  }

  /**
   * Xóa bài đọc
   */
  async deleteReading(readingId: number) {
    // Check if reading exists
    const exists = await this.readingRepository.exists(readingId);
    if (!exists) {
      throw new NotFoundError("Reading content not found");
    }

    return this.readingRepository.delete(readingId);
  }

  /**
   * Xóa nhiều bài đọc
   */
  async deleteReadings(readingIds: number[]) {
    return this.readingRepository.deleteMany(readingIds);
  }

  /**
   * Lấy thống kê bài đọc
   */
  async getStatistics() {
    return this.readingRepository.getStatistics();
  }

  /**
   * Helper: Tính số từ trong văn bản
   */
  private calculateWordCount(text: string): number {
    // Remove HTML tags if any
    const cleanText = text.replace(/<[^>]*>/g, "");
    // Split by whitespace and count non-empty strings
    const words = cleanText.trim().split(/\s+/);
    return words.filter((word) => word.length > 0).length;
  }
}
