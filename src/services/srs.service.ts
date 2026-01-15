import { UserSrsItemRepository } from "../repositories/srs.repository.js";
import { AppError } from "../utils/errors.js";

export class SrsService {
  private srsRepository: UserSrsItemRepository;

  constructor() {
    this.srsRepository = new UserSrsItemRepository();
  }

  async getUserSrsItems(userId: string) {
    return this.srsRepository.findByUserId(userId);
  }

  async getSrsItemById(id: string) {
    const item = await this.srsRepository.findById(id);
    if (!item) {
      throw new AppError("SRS item not found", 404);
    }
    return item;
  }

  async getDueItems(userId: string) {
    return this.srsRepository.findDueForReview(userId);
  }

  async createSrsItem(data: {
    userId: string;
    contentId: string;
    contentType: string;
  }) {
    // Check if item already exists
    const existing = await this.srsRepository.findByContentId(
      data.userId,
      data.contentId,
      data.contentType
    );
    if (existing) {
      throw new AppError("SRS item already exists for this content", 400);
    }

    return this.srsRepository.create({
      user: { connect: { userId: data.userId } },
      contentId: data.contentId,
      contentType: data.contentType,
    });
  }

  async updateSrsItem(
    id: string,
    data: {
      interval?: number;
      easinessFactor?: number;
      repetitions?: number;
      nextReviewAt?: Date;
    }
  ) {
    const item = await this.srsRepository.findById(id);
    if (!item) {
      throw new AppError("SRS item not found", 404);
    }
    return this.srsRepository.update(id, data);
  }

  async deleteSrsItem(id: string) {
    const item = await this.srsRepository.findById(id);
    if (!item) {
      throw new AppError("SRS item not found", 404);
    }
    return this.srsRepository.delete(id);
  }

  async reviewItem(id: string, quality: number) {
    if (quality < 0 || quality > 5) {
      throw new AppError("Quality must be between 0 and 5", 400);
    }

    const item = await this.srsRepository.findById(id);
    if (!item) {
      throw new AppError("SRS item not found", 404);
    }

    return this.srsRepository.updateReview(id, quality);
  }

  async getStatistics(userId: string) {
    return this.srsRepository.getStatistics(userId);
  }
}
