import { SpeakingRepository } from "../repositories/speaking.repository.js";
import { AppError } from "../utils/errors.js";

export class SpeakingService {
  private speakingRepository: SpeakingRepository;

  constructor() {
    this.speakingRepository = new SpeakingRepository();
  }

  async getAll() {
    return this.speakingRepository.findAll();
  }

  async getById(id: number) {
    const content = await this.speakingRepository.findById(id);
    if (!content) {
      throw new AppError("Speaking content not found", 404);
    }
    return content;
  }

  async getByLesson(lessonId: number) {
    return this.speakingRepository.findByLesson(lessonId);
  }

  async create(data: any) {
    return this.speakingRepository.create(data);
  }

  async update(id: number, data: any) {
    const content = await this.speakingRepository.findById(id);
    if (!content) {
      throw new AppError("Speaking content not found", 404);
    }
    return this.speakingRepository.update(id, data);
  }

  async delete(id: number) {
    const content = await this.speakingRepository.findById(id);
    if (!content) {
      throw new AppError("Speaking content not found", 404);
    }
    return this.speakingRepository.delete(id);
  }
}
