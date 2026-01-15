import { GrammarRepository } from "../repositories/grammar.repository.js";
import { AppError } from "../utils/errors.js";

export class GrammarService {
  private grammarRepository: GrammarRepository;

  constructor() {
    this.grammarRepository = new GrammarRepository();
  }

  async getAll() {
    return this.grammarRepository.findAll();
  }

  async getById(id: number) {
    const content = await this.grammarRepository.findById(id);
    if (!content) {
      throw new AppError("Grammar content not found", 404);
    }
    return content;
  }

  async getByLesson(lessonId: number) {
    return this.grammarRepository.findByLesson(lessonId);
  }

  async create(data: any) {
    return this.grammarRepository.create(data);
  }

  async update(id: number, data: any) {
    const content = await this.grammarRepository.findById(id);
    if (!content) {
      throw new AppError("Grammar content not found", 404);
    }
    return this.grammarRepository.update(id, data);
  }

  async delete(id: number) {
    const content = await this.grammarRepository.findById(id);
    if (!content) {
      throw new AppError("Grammar content not found", 404);
    }
    return this.grammarRepository.delete(id);
  }
}
