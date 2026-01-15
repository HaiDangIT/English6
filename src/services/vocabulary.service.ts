import { VocabularyRepository } from "../repositories/vocabulary.repository.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";

export class VocabularyService {
  private vocabularyRepository: VocabularyRepository;

  constructor() {
    this.vocabularyRepository = new VocabularyRepository();
  }

  /**
   * Tạo từ vựng mới
   */
  async createVocabulary(data: {
    word: string;
    phonetic?: string;
    partOfSpeech?: string;
    meaning: string;
    englishDef?: string;
    example?: string;
    imageUrl?: string;
    audioUrl?: string;
    level?: string;
    lessonId?: number;
  }) {
    // Validate required fields
    if (!data.word || !data.meaning) {
      throw new ValidationError("Word and meaning are required");
    }

    // Validate level if provided
    const validLevels = ["A1", "A2", "B1", "B2", "C1", "C2"];
    if (data.level && !validLevels.includes(data.level)) {
      throw new ValidationError(
        `Level must be one of: ${validLevels.join(", ")}`
      );
    }

    return this.vocabularyRepository.create({
      word: data.word,
      phonetic: data.phonetic || null,
      partOfSpeech: data.partOfSpeech || null,
      meaning: data.meaning,
      englishDef: data.englishDef || null,
      example: data.example || null,
      imageUrl: data.imageUrl || null,
      audioUrl: data.audioUrl || null,
      level: data.level || null,
      ...(data.lessonId && {
        lesson: {
          connect: { lessonId: data.lessonId },
        },
      }),
    });
  }

  /**
   * Lấy danh sách từ vựng
   */
  async getVocabularies(params: {
    page?: number;
    pageSize?: number;
    lessonId?: number;
    level?: string;
    partOfSpeech?: string;
    search?: string;
  }) {
    const page = params.page || 1;
    const pageSize = params.pageSize || 50;
    const skip = (page - 1) * pageSize;

    // Build where clause
    const where: any = {};
    if (params.lessonId) where.lessonId = params.lessonId;
    if (params.level) where.level = params.level;
    if (params.partOfSpeech) where.partOfSpeech = params.partOfSpeech;

    // If search is provided, use search method
    if (params.search) {
      return this.vocabularyRepository.search(params.search, {
        skip,
        take: pageSize,
      });
    }

    return this.vocabularyRepository.findAll({
      skip,
      take: pageSize,
      where,
      orderBy: { word: "asc" },
    });
  }

  /**
   * Lấy từ vựng theo ID
   */
  async getVocabularyById(vocabularyId: number) {
    const vocabulary = await this.vocabularyRepository.findById(vocabularyId);
    if (!vocabulary) {
      throw new NotFoundError("Vocabulary not found");
    }
    return vocabulary;
  }

  /**
   * Lấy từ vựng theo lesson
   */
  async getVocabulariesByLesson(lessonId: number) {
    return this.vocabularyRepository.findByLessonId(lessonId);
  }

  /**
   * Lấy từ vựng theo level
   */
  async getVocabulariesByLevel(level: string) {
    const validLevels = ["A1", "A2", "B1", "B2", "C1", "C2"];
    if (!validLevels.includes(level)) {
      throw new ValidationError(
        `Level must be one of: ${validLevels.join(", ")}`
      );
    }
    return this.vocabularyRepository.findByLevel(level);
  }

  /**
   * Tìm kiếm từ vựng
   */
  async searchVocabularies(
    keyword: string,
    params?: { page?: number; pageSize?: number }
  ) {
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 50;
    const skip = (page - 1) * pageSize;

    return this.vocabularyRepository.search(keyword, { skip, take: pageSize });
  }

  /**
   * Cập nhật từ vựng
   */
  async updateVocabulary(
    vocabularyId: number,
    data: {
      word?: string;
      phonetic?: string;
      partOfSpeech?: string;
      meaning?: string;
      englishDef?: string;
      example?: string;
      imageUrl?: string;
      audioUrl?: string;
      level?: string;
      lessonId?: number | null;
    }
  ) {
    // Check if vocabulary exists
    const exists = await this.vocabularyRepository.exists(vocabularyId);
    if (!exists) {
      throw new NotFoundError("Vocabulary not found");
    }

    // Validate level if provided
    if (data.level) {
      const validLevels = ["A1", "A2", "B1", "B2", "C1", "C2"];
      if (!validLevels.includes(data.level)) {
        throw new ValidationError(
          `Level must be one of: ${validLevels.join(", ")}`
        );
      }
    }

    const updateData: any = {
      ...(data.word && { word: data.word }),
      ...(data.phonetic !== undefined && { phonetic: data.phonetic }),
      ...(data.partOfSpeech !== undefined && {
        partOfSpeech: data.partOfSpeech,
      }),
      ...(data.meaning && { meaning: data.meaning }),
      ...(data.englishDef !== undefined && { englishDef: data.englishDef }),
      ...(data.example !== undefined && { example: data.example }),
      ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
      ...(data.audioUrl !== undefined && { audioUrl: data.audioUrl }),
      ...(data.level !== undefined && { level: data.level }),
    };

    // Handle lesson connection
    if (data.lessonId !== undefined) {
      updateData.lesson = data.lessonId
        ? { connect: { lessonId: data.lessonId } }
        : { disconnect: true };
    }

    return this.vocabularyRepository.update(vocabularyId, updateData);
  }

  /**
   * Xóa từ vựng
   */
  async deleteVocabulary(vocabularyId: number) {
    // Check if vocabulary exists
    const exists = await this.vocabularyRepository.exists(vocabularyId);
    if (!exists) {
      throw new NotFoundError("Vocabulary not found");
    }

    return this.vocabularyRepository.delete(vocabularyId);
  }

  /**
   * Xóa nhiều từ vựng
   */
  async deleteVocabularies(vocabularyIds: number[]) {
    return this.vocabularyRepository.deleteMany(vocabularyIds);
  }

  /**
   * Lấy thống kê từ vựng
   */
  async getStatistics() {
    const [total, byLevel, byPartOfSpeech] = await Promise.all([
      this.vocabularyRepository.count(),
      this.vocabularyRepository.count({ level: { not: null } }),
      this.vocabularyRepository.count({ partOfSpeech: { not: null } }),
    ]);

    return {
      total,
      withLevel: byLevel,
      withPartOfSpeech: byPartOfSpeech,
    };
  }
}
