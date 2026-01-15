import { ListeningContentRepository } from "../repositories/listening.repository.js";
import { AppError } from "../utils/errors.js";

export class ListeningService {
  private listeningRepository: ListeningContentRepository;

  constructor() {
    this.listeningRepository = new ListeningContentRepository();
  }

  async getAllListeningContent() {
    return this.listeningRepository.findAll();
  }

  async getListeningContentById(listeningId: number) {
    const content = await this.listeningRepository.findById(listeningId);
    if (!content) {
      throw new AppError("Listening content not found", 404);
    }
    return content;
  }

  async getListeningContentByLessonId(lessonId: number) {
    return this.listeningRepository.findByLessonId(lessonId);
  }

  async createListeningContent(data: {
    lessonId: number;
    audioUrl: string;
    transcriptText?: string;
  }) {
    return this.listeningRepository.create({
      lesson: { connect: { lessonId: data.lessonId } },
      audioUrl: data.audioUrl,
      transcriptText: data.transcriptText ?? null,
    });
  }

  async updateListeningContent(
    listeningId: number,
    data: {
      audioUrl?: string;
      transcriptText?: string;
    }
  ) {
    const content = await this.listeningRepository.findById(listeningId);
    if (!content) {
      throw new AppError("Listening content not found", 404);
    }
    return this.listeningRepository.update(listeningId, data);
  }

  async deleteListeningContent(listeningId: number) {
    const content = await this.listeningRepository.findById(listeningId);
    if (!content) {
      throw new AppError("Listening content not found", 404);
    }
    return this.listeningRepository.delete(listeningId);
  }
}
