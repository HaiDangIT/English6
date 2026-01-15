import { WritingRepository } from "../repositories/writing.repository.js";
import { AppError } from "../utils/errors.js";

export class WritingService {
  private writingRepository: WritingRepository;

  constructor() {
    this.writingRepository = new WritingRepository();
  }

  async getAll() {
    return this.writingRepository.findAll();
  }

  async getById(id: number) {
    const content = await this.writingRepository.findById(id);
    if (!content) {
      throw new AppError("Writing content not found", 404);
    }
    return content;
  }

  async getByLesson(lessonId: number) {
    return this.writingRepository.findByLesson(lessonId);
  }

  async create(data: any) {
    return this.writingRepository.create(data);
  }

  async update(id: number, data: any) {
    const content = await this.writingRepository.findById(id);
    if (!content) {
      throw new AppError("Writing content not found", 404);
    }
    return this.writingRepository.update(id, data);
  }

  async delete(id: number) {
    const content = await this.writingRepository.findById(id);
    if (!content) {
      throw new AppError("Writing content not found", 404);
    }
    return this.writingRepository.delete(id);
  }
}
